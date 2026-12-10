<?php

namespace App\Features\SpaServices\Requests\ServiceBenefits;

use Illuminate\Foundation\Http\FormRequest;

class StoreServiceBenefitRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'text' => ['required', 'string', 'max:255'],
        ];
    }
}
