<?php

namespace App\Features\HomeContent\DTOs\WorkSteps;

use App\Features\HomeContent\Requests\WorkSteps\UpdateWorkStepRequest;
use Illuminate\Http\UploadedFile;

final readonly class UpdateWorkStepData
{
    public function __construct(
        public string $title,
        public string $description,
        // Null: keep the current image.
        public ?UploadedFile $image,
    ) {}

    public static function fromRequest(UpdateWorkStepRequest $request): self
    {
        return new self(
            title: $request->validated('title'),
            description: $request->validated('description'),
            image: $request->file('image'),
        );
    }
}
