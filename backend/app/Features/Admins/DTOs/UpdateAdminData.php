<?php

namespace App\Features\Admins\DTOs;

use App\Features\Admins\Requests\UpdateAdminRequest;

final readonly class UpdateAdminData
{
    public function __construct(
        public string $name,
        public string $email,
        public ?string $password,
    ) {}

    public static function fromRequest(UpdateAdminRequest $request): self
    {
        return new self(
            name: $request->validated('name'),
            email: $request->validated('email'),
            password: $request->validated('password') ?: null,
        );
    }
}
