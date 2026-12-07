<?php

namespace Tests\Feature\Integrations;

use App\Integrations\Images\DTOs\StoredImage;
use App\Integrations\Images\Enums\ImageProfile;
use App\Integrations\Images\Jobs\DeleteImageJob;
use App\Integrations\Images\Services\ImageService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Exceptions\ThrottleRequestsException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Queue;
use RuntimeException;
use Tests\TestCase;

/**
 * Tests use QUEUE_CONNECTION=sync (phpunit.xml): a dispatched job runs at once, unless the test fakes
 * the queue or switches to the database queue.
 */
class ImageServiceTest extends TestCase
{
    use RefreshDatabase;

    private function images(): ImageService
    {
        return resolve(ImageService::class);
    }

    /**
     * @return array{0: int, 1: int, 2: string} Width, height and MIME type of the uploaded bytes.
     */
    private function uploadedSize(StoredImage $stored): array
    {
        $size = getimagesizefromstring($this->imageStorage->contents($stored->fileId));

        return [$size[0], $size[1], $size['mime']];
    }

    public function test_replace_uploads_a_webp_with_a_unique_name_and_deletes_the_old_image(): void
    {
        $old = $this->imageStorage->existing('sliders');

        $saved = null;
        $stored = $this->images()->replace($this->fakeImage(), ImageProfile::Standard, 'sliders', $old->fileId, function (StoredImage $stored) use (&$saved) {
            $saved = $stored;
        });

        $this->assertSame($stored, $saved);
        $this->assertMatchesRegularExpression('#^/lumora-images/sliders/[0-9A-Z]{26}\.webp$#', $stored->path);
        $this->assertSame('image/webp', $this->uploadedSize($stored)[2]);
        $this->imageStorage->assertMissing($old->fileId);
    }

    public function test_wide_images_are_scaled_down_to_their_profile_keeping_their_shape(): void
    {
        $standard = $this->images()->replace($this->fakeImage(3000, 1500), ImageProfile::Standard, 'gallery', null, fn () => null);
        $fullWidth = $this->images()->replace($this->fakeImage(3000, 1500), ImageProfile::FullWidth, 'sliders', null, fn () => null);

        $this->assertSame([1280, 640], array_slice($this->uploadedSize($standard), 0, 2));
        $this->assertSame([2560, 1280], array_slice($this->uploadedSize($fullWidth), 0, 2));
    }

    public function test_narrower_images_are_never_enlarged(): void
    {
        $stored = $this->images()->replace($this->fakeImage(700, 500), ImageProfile::Standard, 'team', null, fn () => null);

        $this->assertSame([700, 500], array_slice($this->uploadedSize($stored), 0, 2));
    }

    public function test_when_saving_fails_the_new_image_is_queued_for_deletion_and_the_old_one_kept(): void
    {
        Queue::fake();
        $old = $this->imageStorage->existing('about');
        $saved = null;

        try {
            $this->images()->replace($this->fakeImage(), ImageProfile::Standard, 'about', $old->fileId, function (StoredImage $stored) use (&$saved) {
                $saved = $stored;
                throw new RuntimeException('database down');
            });
            $this->fail('The exception should be thrown again.');
        } catch (RuntimeException) {
            //
        }

        Queue::assertPushed(DeleteImageJob::class, fn (DeleteImageJob $job) => $job->fileId === $saved->fileId);
        Queue::assertNotPushed(DeleteImageJob::class, fn (DeleteImageJob $job) => $job->fileId === $old->fileId);
    }

    public function test_delete_queues_a_background_job(): void
    {
        Queue::fake();

        $this->images()->delete('file-1');
        $this->images()->delete(null);

        Queue::assertPushed(DeleteImageJob::class, 1);
        Queue::assertPushed(DeleteImageJob::class, fn (DeleteImageJob $job) => $job->fileId === 'file-1');
    }

    /**
     * With the database queue the job row is saved in the same transaction as the data: a rollback
     * removes it, so the image the data still points to is never deleted.
     */
    public function test_the_job_is_kept_only_when_the_transaction_commits(): void
    {
        config(['queue.default' => 'database']);

        DB::beginTransaction();
        $this->images()->delete('rolled-back');
        DB::rollBack();

        $this->assertDatabaseCount('jobs', 0);

        DB::transaction(fn () => $this->images()->delete('committed'));

        $this->assertDatabaseCount('jobs', 1);
        $this->assertStringContainsString('committed', DB::table('jobs')->value('payload'));
    }

    public function test_uploads_are_rate_limited_per_image(): void
    {
        config(['rate_limits.image_uploads.max_per_minute' => 2]);

        $this->images()->replace($this->fakeImage(), ImageProfile::Standard, 'gallery', null, fn () => null);
        $this->images()->replace($this->fakeImage(), ImageProfile::Standard, 'gallery', null, fn () => null);

        try {
            $this->images()->replace($this->fakeImage(), ImageProfile::Standard, 'gallery', null, fn () => null);
            $this->fail('The third upload should be refused.');
        } catch (ThrottleRequestsException $exception) {
            $this->assertGreaterThan(0, $exception->getHeaders()['Retry-After']);
        }

        $this->assertSame(2, $this->imageStorage->count());
    }
}
