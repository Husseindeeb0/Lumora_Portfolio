<?php

namespace App\Features\Collection\Requests;

use App\Integrations\Images\Enums\ImageProfile;
use App\Integrations\Images\Rules\ImageRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * The price is optional: no price shows "Price on Request".
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'description' => ['required', 'string', 'max:1000'],
            'price' => ['nullable', 'numeric', 'min:0', 'max:99999999.99', 'decimal:0,2'],
            'image' => ImageRule::required(ImageProfile::Standard),
        ];
    }
}
