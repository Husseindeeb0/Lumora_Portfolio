<?php

namespace App\Features\Admins\DTOs;

use App\Features\Admins\Requests\StoreAdminRequest;

final readonly class CreateAdminData
{
    public function __construct(
        public string $name,
        public string $email,
        public string $password,
    ) {}

    public static function fromRequest(StoreAdminRequest $request): self
    {
        return new self(
            name: $request->validated('name'),
            email: $request->validated('email'),
            password: $request->validated('password'),
        );
    }
}
