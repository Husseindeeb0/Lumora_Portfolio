<?php

namespace App\Features\Gallery\DTOs;

use App\Features\Gallery\Requests\UpdateGalleryImageRequest;
use Illuminate\Http\UploadedFile;

/**
 * What a PATCH sent. A field that was not sent is not in $fields, so "not sent" (keep it)
 * and null (clear it, optional fields only) stay different. Images that were not sent are not in $images.
 */
final readonly class UpdateGalleryImageData
{
    private const IMAGE_FIELDS = ['image'];

    /**
     * @param  array{spa_service_id?: int}  $fields
     * @param  array{image?: UploadedFile}  $images
     */
    public function __construct(
        public array $fields,
        public array $images,
    ) {}

    public static function fromRequest(UpdateGalleryImageRequest $request): self
    {
        $images = [];
        foreach (self::IMAGE_FIELDS as $field) {
            if ($request->hasFile($field)) {
                $images[$field] = $request->file($field);
            }
        }

        return new self(
            fields: array_diff_key($request->validated(), array_flip(self::IMAGE_FIELDS)),
            images: $images,
        );
    }
}
