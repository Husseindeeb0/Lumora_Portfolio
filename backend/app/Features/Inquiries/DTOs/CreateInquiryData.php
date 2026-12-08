<?php

namespace App\Features\Inquiries\DTOs\Inquiries;

use App\Features\Inquiries\Requests\Inquiries\StoreInquiryRequest;

final readonly class CreateInquiryData
{
    public function __construct(
        public string $name,
        public string $email,
        public string $countryCode,
        public string $phone,
        public ?int $spaServiceId,
        public string $message,
    ) {}

    public static function fromRequest(StoreInquiryRequest $request): self
    {
        $spaServiceId = $request->validated('spa_service_id');

        return new self(
            name: $request->validated('name'),
            email: $request->validated('email'),
            countryCode: $request->validated('country_code'),
            phone: $request->validated('phone'),
            spaServiceId: $spaServiceId === null ? null : (int) $spaServiceId,
            message: $request->validated('message'),
        );
    }
}
