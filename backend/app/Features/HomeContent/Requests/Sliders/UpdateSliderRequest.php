<?php

namespace App\Features\HomeContent\Requests\Sliders;

use App\Features\HomeContent\Models\Slider;
use App\Integrations\Images\Rules\ImageRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateSliderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Only the image can be replaced; a slider's type never changes.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var Slider $slider */
        $slider = $this->route('slider');

        return [
            'image' => ImageRule::required($slider->type->imageProfile()),
        ];
    }
}
