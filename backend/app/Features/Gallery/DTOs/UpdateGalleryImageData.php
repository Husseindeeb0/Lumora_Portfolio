<?php

namespace App\Features\Gallery\DTOs\GalleryImages;

use App\Features\Gallery\Requests\GalleryImages\UpdateGalleryImageRequest;
use Illuminate\Http\UploadedFile;

/**
 * What a PATCH sent. Null means "not sent": keep the current value.
 */
final readonly class UpdateGalleryImageData
{
    public function __construct(
        public ?int $spaServiceId,
        public ?UploadedFile $image,
    ) {}

    public static function fromRequest(UpdateGalleryImageRequest $request): self
    {
        return new self(
            spaServiceId: $request->has('spa_service_id') ? (int) $request->validated('spa_service_id') : null,
            image: $request->file('image'),
        );
    }
}
