<?php

namespace App\Features\Inquiries\Requests;

use Illuminate\Foundation\Http\FormRequest;

class IndexInquiryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Optional ?is_read=true|false (the unread badge uses ?is_read=false and meta.total), ?name=part of a
     * customer's name, and ?page=N.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'is_read' => ['sometimes', 'in:true,false,1,0'],
            'name' => ['sometimes', 'nullable', 'string', 'max:100'],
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

    /**
     * Null (or empty) when the list is not searched by name.
     */
    public function nameFilter(): ?string
    {
        $name = $this->validated('name');

        return $name === null || $name === '' ? null : $name;
    }
}
