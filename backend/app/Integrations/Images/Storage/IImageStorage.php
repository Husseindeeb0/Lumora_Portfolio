<?php

namespace App\Integrations\Images\Storage;

use App\Integrations\Images\DTOs\StoredImage;

/**
 * The image provider (ImageKit today). Only ImageService uses it, never a feature, so changing provider
 * means one new class and one binding in AppServiceProvider.
 */
interface IImageStorage
{
    /**
     * Save the image file in a folder (e.g. "sliders") and return where it was saved.
     */
    public function upload(string $contents, string $fileName, string $folder): StoredImage;

    /**
     * Delete an image by its file ID. Deleting an image that no longer exists is not an error.
     */
    public function delete(string $fileId): void;

    /**
     * The public URL of an image, for API responses.
     */
    public function url(string $path): string;
}
