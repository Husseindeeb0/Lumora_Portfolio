<?php

namespace App\Integrations\Images;

use Illuminate\Http\UploadedFile;

/**
 * Where uploaded images are kept. Features depend only on this interface, so switching between
 * local storage and ImageKit changes one binding in AppServiceProvider and no feature code.
 *
 * The database stores only the path this returns, never a full URL.
 */
interface ImageStorage
{
    /**
     * Save the image in a folder (e.g. "sliders") and return its path.
     */
    public function store(UploadedFile $image, string $folder): string;

    /**
     * Delete an image by its path. Deleting a missing image is not an error.
     */
    public function delete(string $path): void;

    /**
     * The public URL of an image, for API responses.
     */
    public function url(string $path): string;
}
