<?php

namespace App\Features\SpaServices\Requests\SpaServices;

use App\Integrations\Images\Enums\ImageProfile;
use App\Integrations\Images\Rules\ImageRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSpaServiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * PATCH: only the fields sent change. With an image, the frontend sends POST with _method=PATCH.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'required', 'string', 'max:100', Rule::unique('spa_services', 'name')->ignore($this->route('spaService'))],
            'short_description' => ['sometimes', 'required', 'string', 'max:500'],
            'long_description' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'main_image' => ImageRule::optional(ImageProfile::Standard),
            'side_image' => ImageRule::optional(ImageProfile::Standard),
        ];
    }
}
