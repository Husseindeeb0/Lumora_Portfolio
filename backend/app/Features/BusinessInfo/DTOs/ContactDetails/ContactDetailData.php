<?php

namespace App\Features\BusinessInfo\DTOs\ContactDetails;

use App\Features\BusinessInfo\Enums\ContactDetailType;
use App\Features\BusinessInfo\Requests\ContactDetails\StoreContactDetailRequest;
use App\Features\BusinessInfo\Requests\ContactDetails\UpdateContactDetailRequest;

/**
 * Used for both adding and editing a contact detail, which take the same fields.
 */
final readonly class ContactDetailData
{
    public function __construct(
        public ContactDetailType $type,
        public string $value,
    ) {}

    public static function fromRequest(StoreContactDetailRequest|UpdateContactDetailRequest $request): self
    {
        return new self(
            type: ContactDetailType::from($request->validated('type')),
            value: $request->validated('value'),
        );
    }
}
