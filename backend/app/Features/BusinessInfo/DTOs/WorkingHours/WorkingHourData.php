<?php

namespace App\Features\BusinessInfo\DTOs\WorkingHours;

use App\Features\BusinessInfo\Enums\Weekday;
use App\Features\BusinessInfo\Requests\WorkingHours\StoreWorkingHourRequest;
use App\Features\BusinessInfo\Requests\WorkingHours\UpdateWorkingHourRequest;

/**
 * Used for both adding and editing a day's working hours, which take the same fields.
 */
final readonly class WorkingHourData
{
    public function __construct(
        public Weekday $day,
        // "HH:MM", 24 hours.
        public string $opensAt,
        public string $closesAt,
    ) {}

    public static function fromRequest(StoreWorkingHourRequest|UpdateWorkingHourRequest $request): self
    {
        return new self(
            day: Weekday::from((int) $request->validated('day')),
            opensAt: $request->validated('opens_at'),
            closesAt: $request->validated('closes_at'),
        );
    }
}
