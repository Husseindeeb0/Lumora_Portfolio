<?php

namespace App\Features\SpaServices\Resources\ServiceBenefits;

use App\Features\SpaServices\Models\ServiceBenefit;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin ServiceBenefit
 */
class ServiceBenefitResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'service_benefit_id' => $this->service_benefit_id,
            'text' => $this->text,
            'sort_order' => $this->sort_order,
        ];
    }
}
