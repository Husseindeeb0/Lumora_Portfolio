<?php

namespace App\Features\HomeContent\Requests\Sliders;

use App\Features\HomeContent\Enums\SliderType;
use App\Features\HomeContent\Models\Slider;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ReorderSlidersRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * { "type": "desktop", "ids": [3, 1, 2] }: every slider ID of that type exactly once, in the new order.
     * Desktop and mobile sliders are ordered separately.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $type = SliderType::tryFrom((string) $this->input('type'));
        $count = $type === null ? 0 : Slider::query()->where('type', $type)->count();

        return [
            'type' => ['required', Rule::enum(SliderType::class)],
            'ids' => ['required', 'array', 'size:'.$count],
            'ids.*' => ['integer', 'distinct', Rule::exists('sliders', 'slider_id')->where('type', $type?->value)],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'ids.size' => 'Send the IDs of all sliders of this type, each once, in the new order.',
        ];
    }
}
