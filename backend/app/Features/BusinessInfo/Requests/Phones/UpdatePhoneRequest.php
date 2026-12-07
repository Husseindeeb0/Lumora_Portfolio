<?php

namespace App\Features\BusinessInfo\Requests\Phones;

use App\Features\BusinessInfo\Models\Phone;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePhoneRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * is_primary is optional: true makes this phone the primary one; left out keeps it as it is.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var Phone $phone */
        $phone = $this->route('phone');

        return [
            'number' => ['required', 'string', 'max:30', 'regex:/^\+?[0-9 ()-]{6,30}$/', Rule::unique('phones', 'number')->ignoreModel($phone)],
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
