<?php

namespace App\Features\BusinessInfo\Requests\ContactDetails;

use App\Features\BusinessInfo\Enums\ContactDetailType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateContactDetailRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Edit an email or a location; its type may change too.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'type' => ['required', Rule::enum(ContactDetailType::class)],
            // An email must be a valid address; a location is free text.
            'value' => ['required', 'string', 'max:255', Rule::when($this->input('type') === ContactDetailType::Email->value, ['email'])],
        ];
    }
}
