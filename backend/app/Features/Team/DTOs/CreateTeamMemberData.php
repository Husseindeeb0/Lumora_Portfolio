<?php

namespace App\Features\Team\DTOs;

use App\Features\Team\Requests\StoreTeamMemberRequest;
use Illuminate\Http\UploadedFile;

final readonly class CreateTeamMemberData
{
    public function __construct(
        public string $name,
        public string $role,
        public UploadedFile $image,
    ) {}

    public static function fromRequest(StoreTeamMemberRequest $request): self
    {
        return new self(
            name: $request->validated('name'),
            role: $request->validated('role'),
            image: $request->file('image'),
        );
    }
}
