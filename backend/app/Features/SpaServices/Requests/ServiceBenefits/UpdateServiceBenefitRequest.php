<?php

namespace App\Features\SpaServices\Requests\ServiceBenefits;

use Illuminate\Foundation\Http\FormRequest;

class UpdateServiceBenefitRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * PATCH: the text is the only field, so it is required.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'text' => ['required', 'string', 'max:255'],
        ];
    }
}
