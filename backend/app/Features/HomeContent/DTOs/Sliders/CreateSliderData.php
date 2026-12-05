<?php

namespace App\Features\HomeContent\DTOs\Sliders;

use App\Features\HomeContent\Enums\SliderType;
use App\Features\HomeContent\Requests\Sliders\StoreSliderRequest;
use Illuminate\Http\UploadedFile;

final readonly class CreateSliderData
{
    public function __construct(
        public UploadedFile $image,
        public SliderType $type,
    ) {}

    public static function fromRequest(StoreSliderRequest $request): self
    {
        return new self(
            image: $request->file('image'),
            type: SliderType::from($request->validated('type')),
        );
    }
}
