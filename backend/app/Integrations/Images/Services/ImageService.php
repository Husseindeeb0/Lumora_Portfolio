<?php

namespace App\Integrations\Images\Services;

use App\Integrations\Images\DTOs\StoredImage;
use App\Integrations\Images\Enums\ImageProfile;
use App\Integrations\Images\Jobs\DeleteImageJob;
use App\Integrations\Images\Storage\IImageStorage;
use GdImage;
use Illuminate\Http\Exceptions\ThrottleRequestsException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

/**
 * What features use for images: upload or replace, delete, and URLs, the same way everywhere.
 *
 * Every upload is counted by the 'image-uploads' rate limiter, converted to WebP, scaled down to its
 * profile's max width (never enlarged), and given a random unique name. It works through IImageStorage,
 * so it does not know which provider keeps the files. Deleting is done in the background by DeleteImageJob.
 */
class ImageService
{
    public function __construct(
        private readonly IImageStorage $storage,
    ) {}

    /**
     * Upload $image, then call $save with where it was stored (usually to save its path and file ID).
     * If $save fails, the new image is deleted again, so no unused files are left behind.
     * After success the old image, if any, is deleted.
     *
     * Call it outside a database transaction (do the database work inside $save): the upload is a slow
     * external call that should not keep a transaction open, and the clean-up job after a failed save
     * would be rolled back together with that transaction.
     *
     * @param  callable(StoredImage $stored): void  $save
     *
     * @throws ThrottleRequestsException When the admin uploaded too many images this minute (429).
     */
    public function replace(UploadedFile $image, ImageProfile $profile, string $folder, ?string $oldFileId, callable $save): StoredImage
    {
        $this->countUpload();

        $stored = $this->storage->upload($this->toWebp($image, $profile), Str::ulid().'.webp', $folder);

        try {
            $save($stored);
        } catch (Throwable $exception) {
            $this->delete($stored->fileId);

            throw $exception;
        }

        $this->delete($oldFileId);

        return $stored;
    }

    /**
     * Queue the image for deletion in the background (a row in the `jobs` table).
     *
     * Called inside a transaction (e.g. deleting a slider), the job row is saved in that same transaction:
     * if the transaction rolls back, the job disappears with it and the image the row still points to is
     * kept; if it commits, the worker deletes the image and retries until it succeeds.
     * This needs QUEUE_CONNECTION=database (the same database as the data).
     */
    public function delete(?string $fileId): void
    {
        if ($fileId === null || $fileId === '') {
            return;
        }

        DeleteImageJob::dispatch($fileId);
    }

    public function url(?string $path): ?string
    {
        return $path ? $this->storage->url($path) : null;
    }

    /**
     * Uses the 'image-uploads' limiter from RateLimitServiceProvider, counted per image.
     */
    private function countUpload(): void
    {
        $limit = RateLimiter::limiter('image-uploads')(request());
        $key = 'image-uploads:'.$limit->key;

        if (RateLimiter::tooManyAttempts($key, $limit->maxAttempts)) {
            $seconds = RateLimiter::availableIn($key);

            throw new ThrottleRequestsException(
                "Too many image uploads. Please try again in {$seconds} seconds.",
                headers: ['Retry-After' => $seconds],
            );
        }

        RateLimiter::hit($key, $limit->decaySeconds);
    }

    /**
     * Re-encoding also removes hidden metadata (such as the GPS location of a phone photo)
     * and anything else smuggled inside the original file.
     */
    private function toWebp(UploadedFile $image, ImageProfile $profile): string
    {
        $picture = imagecreatefromstring((string) file_get_contents($image->getRealPath()));

        if ($picture === false) {
            throw new RuntimeException('The uploaded image could not be read.');
        }

        // WebP needs true colour; palette PNGs (and their transparency) are converted first.
        imagepalettetotruecolor($picture);

        $picture = $this->scaleDown($this->rotateUpright($picture, $image), $profile->maxWidth());

        imagesavealpha($picture, true);

        ob_start();
        imagewebp($picture, null, config('images.webp_quality'));

        return (string) ob_get_clean();
    }

    /**
     * Phones save photos sideways with an "Orientation" flag that viewers follow; GD ignores it,
     * so the photo is turned upright here. Mirrored orientations are too rare to handle.
     */
    private function rotateUpright(GdImage $picture, UploadedFile $image): GdImage
    {
        if ($image->getMimeType() !== 'image/jpeg') {
            return $picture;
        }

        $exif = @exif_read_data($image->getRealPath());

        $degrees = match ($exif['Orientation'] ?? 1) {
            3 => 180,
            6 => 270,
            8 => 90,
            default => 0,
        };

        return $degrees === 0 ? $picture : imagerotate($picture, $degrees, 0);
    }

    /**
     * Keeps the shape (aspect ratio). Narrower images are left as they are.
     */
    private function scaleDown(GdImage $picture, int $maxWidth): GdImage
    {
        $width = imagesx($picture);
        $height = imagesy($picture);

        if ($width <= $maxWidth) {
            return $picture;
        }

        $newHeight = (int) round($height * $maxWidth / $width);

        $scaled = imagecreatetruecolor($maxWidth, $newHeight);
        imagealphablending($scaled, false);
        imagecopyresampled($scaled, $picture, 0, 0, 0, 0, $maxWidth, $newHeight, $width, $height);

        return $scaled;
    }
}
