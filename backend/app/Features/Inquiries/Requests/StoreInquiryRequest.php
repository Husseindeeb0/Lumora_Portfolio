<?php

namespace App\Features\Inquiries\Requests\Inquiries;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * The public contact form.
 */
class StoreInquiryRequest extends FormRequest
{
    /**
     * A hidden form field real visitors never see or fill. Spam bots fill every field.
     */
    private const HONEYPOT_FIELD = 'website';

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
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'string', 'email', 'max:255'],
            'country_code' => ['required', 'string', 'regex:/^\+[0-9]{1,4}$/'],
            'phone' => ['required', 'string', 'regex:/^[0-9 -]{6,20}$/'],
            'spa_service_id' => ['nullable', 'integer', Rule::exists('spa_services', 'spa_service_id')],
            'message' => ['required', 'string', 'max:2000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'country_code.regex' => 'The country code must look like +961.',
            'phone.regex' => 'The phone may contain only digits, spaces and dashes (6 to 20 characters).',
        ];
    }

    /**
     * True when the hidden honeypot field was filled in, so a bot sent the form.
     * It is not a validation rule on purpose: an error would tell the bot it was caught.
     */
    public function isFromBot(): bool
    {
        return $this->filled(self::HONEYPOT_FIELD);
    }
}
