<?php

namespace App\Features\Collection\Requests;

use App\Features\Collection\Models\Product;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReorderProductsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * { "ids": [3, 1, 2] }: every product ID exactly once, in the new order.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'ids' => ['required', 'array', 'size:'.Product::query()->count()],
            'ids.*' => ['integer', 'distinct', Rule::exists('products', 'product_id')],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'ids.size' => 'Send the IDs of all products, each once, in the new order.',
        ];
    }
}
