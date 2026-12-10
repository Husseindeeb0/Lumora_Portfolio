<?php

namespace App\Features\SpaServices\DTOs\SpaServices;

use App\Features\SpaServices\Requests\SpaServices\StoreSpaServiceRequest;
use Illuminate\Http\UploadedFile;

final readonly class CreateSpaServiceData
{
    public function __construct(
        public string $name,
        public string $shortDescription,
        public ?string $longDescription,
        public UploadedFile $mainImage,
        public UploadedFile $sideImage,
    ) {}

    public static function fromRequest(StoreSpaServiceRequest $request): self
    {
        return new self(
            name: $request->validated('name'),
            shortDescription: $request->validated('short_description'),
            longDescription: $request->validated('long_description'),
            mainImage: $request->file('main_image'),
            sideImage: $request->file('side_image'),
        );
    }
}
