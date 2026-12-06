<?php

namespace App\Features\HomeContent\Requests\Sliders;

use App\Features\HomeContent\Enums\SliderType;
use App\Integrations\Images\Rules\ImageRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSliderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * The image limits depend on the type: desktop sliders must be larger. With an invalid type the
     * mobile (smaller) limits are used, and the type itself is reported as invalid.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $type = SliderType::tryFrom((string) $this->input('type')) ?? SliderType::Mobile;

        return [
            'image' => ImageRule::required($type->imageProfile()),
            'type' => ['required', Rule::enum(SliderType::class)],
        ];
    }
}
