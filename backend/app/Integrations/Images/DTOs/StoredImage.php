<?php

namespace App\Integrations\Images\DTOs;

/**
 * An image saved at the provider. Features store both values in the database:
 * the path builds the URL, the file ID is needed to delete it.
 */
final readonly class StoredImage
{
    public function __construct(
        public string $path,
        public string $fileId,
    ) {}
}
