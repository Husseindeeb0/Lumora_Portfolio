<?php

namespace App\Features\Testimonials\DTOs;

use App\Features\Testimonials\Requests\StoreTestimonialRequest;
use Illuminate\Http\UploadedFile;

final readonly class CreateTestimonialData
{
    public function __construct(
        public string $name,
        public string $role,
        public string $message,
        public int $rating,
        public ?UploadedFile $image,
    ) {}

    public static function fromRequest(StoreTestimonialRequest $request): self
    {
        return new self(
            name: $request->validated('name'),
            role: $request->validated('role'),
            message: $request->validated('message'),
            rating: (int) $request->validated('rating'),
            image: $request->file('image'),
        );
    }
}
