<?php

namespace App\Features\Collection\DTOs;

use App\Features\Collection\Requests\StoreProductRequest;
use Illuminate\Http\UploadedFile;

final readonly class CreateProductData
{
    public function __construct(
        public string $name,
        public string $description,
        public ?string $price,
        public UploadedFile $image,
    ) {}

    public static function fromRequest(StoreProductRequest $request): self
    {
        $price = $request->validated('price');

        return new self(
            name: $request->validated('name'),
            description: $request->validated('description'),
            price: $price === null ? null : (string) $price,
            image: $request->file('image'),
        );
    }
}
