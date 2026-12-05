<?php

namespace App\Features\HomeContent\Requests\Sliders;

use App\Integrations\Images\ImageRules;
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
        return [
            'image' => ImageRules::required(),
        ];
    }
}
