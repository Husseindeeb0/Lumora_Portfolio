<?php

namespace App\Features\BusinessInfo\Services;

use App\Features\BusinessInfo\DTOs\WorkingHours\WorkingHourData;
use App\Features\BusinessInfo\Models\WorkingHour;
use Illuminate\Database\Eloquent\Collection;

/**
 * Opening hours, at most one row per day. A day without a row is closed.
 * Always listed Monday to Sunday, so there is no manual ordering.
 */
class WorkingHourService
{
    public function __construct(
        private readonly BusinessInfoService $businessInfo,
    ) {}

    /**
     * @return Collection<int, WorkingHour>
     */
    public function getWorkingHours(): Collection
    {
        return WorkingHour::query()->orderBy('day')->get();
    }

    public function createWorkingHour(WorkingHourData $data): WorkingHour
    {
        $workingHour = WorkingHour::create([
            'day' => $data->day,
            'opens_at' => $data->opensAt,
            'closes_at' => $data->closesAt,
        ]);

        $this->businessInfo->clearCache();

        return $workingHour;
    }

    public function updateWorkingHour(WorkingHour $workingHour, WorkingHourData $data): WorkingHour
    {
        $workingHour->update([
            'day' => $data->day,
            'opens_at' => $data->opensAt,
            'closes_at' => $data->closesAt,
        ]);

        $this->businessInfo->clearCache();

        return $workingHour;
    }

    /**
     * The day becomes closed.
     */
    public function deleteWorkingHour(WorkingHour $workingHour): void
    {
        $workingHour->delete();

        $this->businessInfo->clearCache();
    }
}
