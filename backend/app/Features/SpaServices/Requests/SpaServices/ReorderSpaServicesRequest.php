<?php

namespace App\Features\SpaServices\Requests\SpaServices;

use App\Features\SpaServices\Models\SpaService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReorderSpaServicesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * { "ids": [3, 1, 2] }: every service ID exactly once, in the new order.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'ids' => ['required', 'array', 'size:'.SpaService::query()->count()],
            'ids.*' => ['integer', 'distinct', Rule::exists('spa_services', 'spa_service_id')],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'ids.size' => 'Send the IDs of all services, each once, in the new order.',
        ];
    }
}
