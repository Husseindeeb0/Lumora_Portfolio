<?php

namespace App\Features\Inquiries\Requests\Inquiries;

use Illuminate\Foundation\Http\FormRequest;

class UpdateInquiryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * PATCH: the admin only marks a message as read or unread; its content never changes.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'is_read' => ['required', 'boolean'],
        ];
    }
}
