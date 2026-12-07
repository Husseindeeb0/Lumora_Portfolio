<?php

namespace App\Features\BusinessInfo\Resources\WorkingHours;

use App\Features\BusinessInfo\Models\WorkingHour;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * day: 1 = Monday ... 7 = Sunday. Times as "HH:MM" (MySQL returns "HH:MM:SS").
 *
 * @mixin WorkingHour
 */
class WorkingHourResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'working_hour_id' => $this->working_hour_id,
            'day' => $this->day,
            'opens_at' => substr($this->opens_at, 0, 5),
            'closes_at' => substr($this->closes_at, 0, 5),
        ];
    }
}
