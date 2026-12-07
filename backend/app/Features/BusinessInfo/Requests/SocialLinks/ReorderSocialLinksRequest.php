<?php

namespace App\Features\BusinessInfo\Requests\SocialLinks;

use App\Features\BusinessInfo\Models\SocialLink;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReorderSocialLinksRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * { "ids": [3, 1, 2] }: every social link ID exactly once, in the new order.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'ids' => ['required', 'array', 'size:'.SocialLink::query()->count()],
            'ids.*' => ['integer', 'distinct', Rule::exists('social_links', 'social_link_id')],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'ids.size' => 'Send the IDs of all social links, each once, in the new order.',
        ];
    }
}
