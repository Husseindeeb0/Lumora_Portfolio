<?php

namespace App\Features\Auth\DTOs;

use App\Features\Auth\Requests\LoginRequest;

final readonly class LoginData
{
    public function __construct(
        public string $email,
        public string $password,
        public bool $remember,
        public string $ipAddress,
    ) {}

    public static function fromRequest(LoginRequest $request): self
    {
        return new self(
            // Emails are saved in lowercase (see the Admin model).
            email: mb_strtolower($request->validated('email')),
            password: $request->validated('password'),
            remember: $request->boolean('remember'),
            ipAddress: (string) $request->ip(),
        );
    }
}
