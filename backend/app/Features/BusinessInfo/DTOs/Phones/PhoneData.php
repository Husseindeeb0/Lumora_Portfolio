<?php

namespace App\Features\BusinessInfo\DTOs\Phones;

use App\Features\BusinessInfo\Requests\Phones\StorePhoneRequest;
use App\Features\BusinessInfo\Requests\Phones\UpdatePhoneRequest;

/**
 * Used for both adding and editing a phone, which take the same fields.
 */
final readonly class PhoneData
{
    public function __construct(
        public string $number,
        // Null: not sent, keep the phone's current primary state.
        public ?bool $isPrimary,
    ) {}

    public static function fromRequest(StorePhoneRequest|UpdatePhoneRequest $request): self
    {
        return new self(
            number: $request->validated('number'),
            isPrimary: $request->has('is_primary') ? $request->boolean('is_primary') : null,
        );
    }
}
