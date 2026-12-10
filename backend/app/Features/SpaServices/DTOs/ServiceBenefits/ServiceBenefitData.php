<?php

namespace App\Features\SpaServices\DTOs\ServiceBenefits;

use App\Features\SpaServices\Requests\ServiceBenefits\StoreServiceBenefitRequest;
use App\Features\SpaServices\Requests\ServiceBenefits\UpdateServiceBenefitRequest;

/**
 * Adding and editing a benefit take the same field.
 */
final readonly class ServiceBenefitData
{
    public function __construct(
        public string $text,
    ) {}

    public static function fromRequest(StoreServiceBenefitRequest|UpdateServiceBenefitRequest $request): self
    {
        return new self(
            text: $request->validated('text'),
        );
    }
}
