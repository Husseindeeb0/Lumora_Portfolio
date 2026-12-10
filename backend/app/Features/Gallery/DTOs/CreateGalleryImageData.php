<?php

namespace App\Features\Gallery\DTOs;

use App\Features\Gallery\Requests\StoreGalleryImageRequest;
use Illuminate\Http\UploadedFile;

final readonly class CreateGalleryImageData
{
    public function __construct(
        public int $spaServiceId,
        public UploadedFile $image,
    ) {}

    public static function fromRequest(StoreGalleryImageRequest $request): self
    {
        return new self(
            spaServiceId: (int) $request->validated('spa_service_id'),
            image: $request->file('image'),
        );
    }
}
