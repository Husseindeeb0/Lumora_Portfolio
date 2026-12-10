<?php

namespace App\Features\SpaServices\Requests\ServiceBenefits;

use App\Features\SpaServices\Models\SpaService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReorderServiceBenefitsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * { "ids": [3, 1, 2] }: every benefit ID of this service exactly once, in the new order.
     * Benefits of another service are rejected by the exists rule.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var SpaService $spaService */
        $spaService = $this->route('spaService');

        return [
            'ids' => ['required', 'array', 'size:'.$spaService->benefits()->count()],
            'ids.*' => ['integer', 'distinct', Rule::exists('service_benefits', 'service_benefit_id')->where('spa_service_id', $spaService->spa_service_id)],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'ids.size' => 'Send the IDs of all benefits of this service, each once, in the new order.',
        ];
    }
}
