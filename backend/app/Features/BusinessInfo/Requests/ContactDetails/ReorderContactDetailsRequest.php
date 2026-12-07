<?php

namespace App\Features\BusinessInfo\Requests\ContactDetails;

use App\Features\BusinessInfo\Models\ContactDetail;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReorderContactDetailsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * { "ids": [3, 1, 2] }: every contact detail ID (emails and locations) exactly once, in the new order.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'ids' => ['required', 'array', 'size:'.ContactDetail::query()->count()],
            'ids.*' => ['integer', 'distinct', Rule::exists('contact_details', 'contact_detail_id')],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'ids.size' => 'Send the IDs of all contact details, each once, in the new order.',
        ];
    }
}
