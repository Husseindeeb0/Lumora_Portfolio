<?php

namespace App\Features\HomeContent\Requests\Sliders;

use App\Features\HomeContent\Enums\SliderType;
use App\Integrations\Images\ImageRules;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSliderRequest extends FormRequest
{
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
            'image' => ImageRules::required(),
            'type' => ['required', Rule::enum(SliderType::class)],
        ];
    }
}
