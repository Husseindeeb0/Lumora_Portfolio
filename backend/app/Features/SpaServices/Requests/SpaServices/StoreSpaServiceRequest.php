<?php

namespace App\Features\SpaServices\Requests\SpaServices;

use App\Integrations\Images\Enums\ImageProfile;
use App\Integrations\Images\Rules\ImageRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSpaServiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Both images are required.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100', Rule::unique('spa_services', 'name')],
            'short_description' => ['required', 'string', 'max:500'],
            'long_description' => ['nullable', 'string', 'max:5000'],
            'main_image' => ImageRule::required(ImageProfile::Standard),
            'side_image' => ImageRule::required(ImageProfile::Standard),
        ];
    }
}
