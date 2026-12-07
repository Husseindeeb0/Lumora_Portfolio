<?php

namespace App\Features\BusinessInfo\Requests\Phones;

use App\Features\BusinessInfo\Models\Phone;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReorderPhonesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * { "ids": [3, 1, 2] }: every phone ID exactly once, in the new order.
     * The size, distinct and exists rules together make sure no phone is missing or repeated.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'ids' => ['required', 'array', 'size:'.Phone::query()->count()],
            'ids.*' => ['integer', 'distinct', Rule::exists('phones', 'phone_id')],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'ids.size' => 'Send the IDs of all phones, each once, in the new order.',
        ];
    }
}
