<?php

namespace App\Integrations\Images\Jobs;

use App\Integrations\Images\Storage\IImageStorage;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

/**
 * Deletes one image from the provider (ImageKit), in the background.
 *
 * ImageService queues it with DeleteImageJob::dispatch($fileId), which adds a row to the `jobs` table.
 * The queue worker (`php artisan queue:work`, started by `composer run dev`) runs handle(); on success
 * the row is removed, on failure it is tried again after the backoff. After the last try the job moves
 * to the `failed_jobs` table with its error (`php artisan queue:retry all` runs those again).
 *
 * Running twice is harmless: deleting an image that is already gone is not an error.
 */
class DeleteImageJob implements ShouldQueue
{
    use Queueable;

    /**
     * How many times the worker tries before the job moves to failed_jobs.
     */
    public int $tries;

    public function __construct(
        public readonly string $fileId,
    ) {
        $this->tries = config('images.delete_job.tries');
    }

    /**
     * Seconds to wait before each retry; the last value is used for any further retries.
     *
     * @return list<int>
     */
    public function backoff(): array
    {
        return config('images.delete_job.backoff_seconds');
    }

    /**
     * Laravel injects IImageStorage here, like method injection in .NET.
     * An exception (ImageKit down, timeout) makes the worker retry later.
     */
    public function handle(IImageStorage $storage): void
    {
        $storage->delete($this->fileId);
    }
}
