<?php

namespace App\Integrations\Images;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Throwable;

/**
 * What features use for images: upload, replace, delete and URLs, the same way everywhere.
 * It works through ImageStorage, so it does not know whether the files are local or on ImageKit.
 */
class ImageManager
{
    public function __construct(
        private readonly ImageStorage $storage,
    ) {}

    /**
     * Upload $image, then call $save with its new path (usually to save the path in the database).
     * If $save fails, the new image is deleted again, so no unused files are left behind.
     * After success the old image, if any, is deleted.
     *
     * @param  callable(string $newPath): void  $save
     */
    public function replace(UploadedFile $image, string $folder, ?string $oldPath, callable $save): string
    {
        $newPath = $this->storage->store($image, $folder);

        try {
            $save($newPath);
        } catch (Throwable $exception) {
            $this->storage->delete($newPath);

            throw $exception;
        }

        $this->delete($oldPath);

        return $newPath;
    }

    /**
     * Delete an image once the current database transaction has committed (at once if there is none),
     * so a rolled-back change never loses the image it still points to.
     * Later this becomes a queued background job.
     */
    public function delete(?string $path): void
    {
        if ($path === null || $path === '') {
            return;
        }

        DB::afterCommit(fn () => $this->storage->delete($path));
    }

    public function url(?string $path): ?string
    {
        return $path ? $this->storage->url($path) : null;
    }
}
