<?php

namespace App\Features\SpaServices\Services;

use App\Features\SpaServices\DTOs\ServiceBenefits\ServiceBenefitData;
use App\Features\SpaServices\Models\ServiceBenefit;
use App\Features\SpaServices\Models\SpaService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

/**
 * The benefits of one service, in their own order.
 */
class ServiceBenefitService
{
    /**
     * @return Collection<int, ServiceBenefit>
     */
    public function getBenefits(SpaService $spaService): Collection
    {
        return $spaService->benefits()->orderBy('sort_order')->get();
    }

    /**
     * The new benefit goes to the end of this service's list.
     */
    public function createBenefit(SpaService $spaService, ServiceBenefitData $data): ServiceBenefit
    {
        $benefit = new ServiceBenefit(['text' => $data->text]);
        $benefit->sort_order = (int) $spaService->benefits()->max('sort_order') + 1;
        $spaService->benefits()->save($benefit);

        return $benefit;
    }

    public function updateBenefit(ServiceBenefit $benefit, ServiceBenefitData $data): ServiceBenefit
    {
        $benefit->update(['text' => $data->text]);

        return $benefit;
    }

    /**
     * @param  list<int>  $ids  Every benefit ID of this service, in the new order.
     * @return Collection<int, ServiceBenefit>
     */
    public function reorderBenefits(SpaService $spaService, array $ids): Collection
    {
        DB::transaction(function () use ($ids) {
            foreach ($ids as $index => $id) {
                ServiceBenefit::query()->whereKey($id)->update(['sort_order' => $index + 1]);
            }
        });

        return $this->getBenefits($spaService);
    }

    public function deleteBenefit(ServiceBenefit $benefit): void
    {
        $benefit->delete();
    }
}
