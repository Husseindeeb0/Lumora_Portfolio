<?php

namespace App\Features\HomeContent\Services;

use App\Features\HomeContent\Models\ExtraService;
use Illuminate\Database\Eloquent\Collection;

/**
 * The names listed in the homepage section "What else we do".
 */
class ExtraServiceService
{
    public function __construct(
        private readonly HomePageService $homePage,
    ) {}

    /**
     * @return Collection<int, ExtraService>
     */
    public function getExtraServices(): Collection
    {
        return ExtraService::query()->orderBy('extra_service_id')->get();
    }

    public function createExtraService(string $name): ExtraService
    {
        $extraService = ExtraService::create(['name' => $name]);

        $this->homePage->clearCache();

        return $extraService;
    }

    public function updateExtraService(ExtraService $extraService, string $name): ExtraService
    {
        $extraService->update(['name' => $name]);

        $this->homePage->clearCache();

        return $extraService;
    }

    public function deleteExtraService(ExtraService $extraService): void
    {
        $extraService->delete();

        $this->homePage->clearCache();
    }
}
