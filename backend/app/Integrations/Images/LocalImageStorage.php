<?php

namespace App\Integrations\Images;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

/**
 * Temporary: keeps images on this server's "public" disk (storage/app/public), served from /storage
 * after `php artisan storage:link`. It will be replaced by an ImageKit implementation.
 */
class LocalImageStorage implements ImageStorage
{
    private const DISK = 'public';

    public function store(UploadedFile $image, string $folder): string
    {
        // Laravel gives the file a random name, so uploads never overwrite each other.
        return $image->store($folder, self::DISK);
    }

    public function delete(string $path): void
    {
        Storage::disk(self::DISK)->delete($path);
    }

    public function url(string $path): string
    {
        return Storage::disk(self::DISK)->url($path);
    }
}
