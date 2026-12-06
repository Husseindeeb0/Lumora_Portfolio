<?php

namespace Tests\Feature\Integrations;

use App\Integrations\Images\DTOs\StoredImage;
use App\Integrations\Images\Enums\ImageProfile;
use App\Integrations\Images\Services\ImageService;
use App\Integrations\Images\Storage\IImageStorage;
use Illuminate\Http\Exceptions\ThrottleRequestsException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Exceptions;
use RuntimeException;
use Tests\Fakes\FakeImageStorage;
use Tests\TestCase;

class ImageServiceTest extends TestCase
{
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

    public function test_when_saving_fails_the_new_image_is_removed_and_the_old_one_kept(): void
    {
        $old = $this->imageStorage->existing('about');

        try {
            $this->images()->replace($this->fakeImage(), ImageProfile::Standard, 'about', $old->fileId, function () {
                throw new RuntimeException('database down');
            });
            $this->fail('The exception should be thrown again.');
        } catch (RuntimeException) {
            //
        }

        $this->assertSame(1, $this->imageStorage->count());
        $this->imageStorage->assertExists($old->fileId);
    }

    public function test_an_image_is_not_deleted_when_the_transaction_rolls_back(): void
    {
        $kept = $this->imageStorage->existing('sliders');

        DB::beginTransaction();
        $this->images()->delete($kept->fileId);
        DB::rollBack();

        $this->imageStorage->assertExists($kept->fileId);
    }

    public function test_a_failed_delete_is_logged_instead_of_failing_the_saved_change(): void
    {
        Exceptions::fake();
        $this->app->instance(IImageStorage::class, new class extends FakeImageStorage
        {
            public function delete(string $fileId): void
            {
                throw new RuntimeException('ImageKit is down');
            }
        });

        $this->images()->delete('file-1');

        Exceptions::assertReported(RuntimeException::class);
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
