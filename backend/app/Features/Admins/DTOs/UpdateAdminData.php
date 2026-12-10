<?php

namespace App\Features\Admins\DTOs;

use App\Features\Admins\Requests\UpdateAdminRequest;

/**
 * What a PATCH sent. A field that was not sent is not in $fields, so it is kept.
 */
final readonly class UpdateAdminData
{
    /**
     * @param  array{name?: string, email?: string, password?: string}  $fields
     */
    public function __construct(
        public array $fields,
    ) {}

    public static function fromRequest(UpdateAdminRequest $request): self
    {
        return new self(
            fields: $request->validated(),
        );
    }

    public function changesPassword(): bool
    {
        return array_key_exists('password', $this->fields);
    }
}
