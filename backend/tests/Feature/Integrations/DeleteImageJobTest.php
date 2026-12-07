<?php

namespace Tests\Feature\Integrations;

use App\Integrations\Images\Jobs\DeleteImageJob;
use RuntimeException;
use Tests\Fakes\FakeImageStorage;
use Tests\TestCase;

class DeleteImageJobTest extends TestCase
{
    public function test_it_deletes_the_image_by_its_file_id(): void
    {
        $image = $this->imageStorage->existing('sliders');

        (new DeleteImageJob($image->fileId))->handle($this->imageStorage);

        $this->imageStorage->assertMissing($image->fileId);
    }

    public function test_tries_and_waits_come_from_the_config(): void
    {
        config([
            'images.delete_job.tries' => 3,
            'images.delete_job.backoff_seconds' => [5, 30],
        ]);

        $job = new DeleteImageJob('file-1');

        $this->assertSame(3, $job->tries);
        $this->assertSame([5, 30], $job->backoff());
    }

    /**
     * The worker retries a job only when handle() throws, so a provider failure must not be swallowed.
     */
    public function test_a_provider_failure_is_thrown_so_the_worker_retries(): void
    {
        $failingStorage = new class extends FakeImageStorage
        {
            public function delete(string $fileId): void
            {
                throw new RuntimeException('ImageKit is down');
            }
        };

        $this->expectException(RuntimeException::class);

        (new DeleteImageJob('file-1'))->handle($failingStorage);
    }
}
