<?php

namespace App\Features\HomeContent\Requests\Sliders;

use App\Features\HomeContent\Enums\SliderType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class IndexSliderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Optional ?type=desktop or ?type=mobile; without it, both types are listed.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'type' => ['sometimes', Rule::enum(SliderType::class)],
        ];
    }
}
