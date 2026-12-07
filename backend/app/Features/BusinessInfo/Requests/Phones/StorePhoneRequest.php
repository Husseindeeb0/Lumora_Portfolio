<?php

namespace App\Features\BusinessInfo\Requests\Phones;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePhoneRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * is_primary is optional: the first phone becomes primary automatically.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'number' => ['required', 'string', 'max:30', 'regex:/^\+?[0-9 ()-]{6,30}$/', Rule::unique('phones', 'number')],
            'is_primary' => ['sometimes', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'number.regex' => 'The number may contain only digits, spaces, brackets, dashes and a leading +.',
        ];
    }
}
