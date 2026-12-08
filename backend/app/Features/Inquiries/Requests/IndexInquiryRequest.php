<?php

namespace App\Features\Inquiries\Requests\Inquiries;

use Illuminate\Foundation\Http\FormRequest;

class IndexInquiryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Optional ?is_read=true|false (the unread badge uses ?is_read=false and meta.total) and ?page=N.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'is_read' => ['sometimes', 'in:true,false,1,0'],
            'page' => ['sometimes', 'integer', 'min:1'],
        ];
    }

    /**
     * Null when the list is not filtered.
     */
    public function isReadFilter(): ?bool
    {
        return $this->has('is_read') ? $this->boolean('is_read') : null;
    }
}
