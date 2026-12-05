<?php

namespace App\Features\HomeContent\Services;

use App\Features\HomeContent\DTOs\Stats\UpdateStatsData;
use App\Features\HomeContent\Models\Stat;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

/**
 * The four predefined stats. Only their numbers can change.
 */
class StatService
{
    public function __construct(
        private readonly HomePageService $homePage,
    ) {}

    /**
     * @return Collection<int, Stat>
     */
    public function getStats(): Collection
    {
        return Stat::query()->orderBy('stat_id')->get();
    }

    /**
     * All four values are saved together or not at all.
     *
     * @return Collection<int, Stat>
     */
    public function updateStats(UpdateStatsData $data): Collection
    {
        DB::transaction(function () use ($data) {
            foreach ($data->values as $key => $value) {
                Stat::query()->updateOrCreate(['key' => $key], ['value' => $value]);
            }

            $this->homePage->clearCache();
        });

        return $this->getStats();
    }
}
