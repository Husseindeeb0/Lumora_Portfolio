<?php

namespace App\Features\HomeContent\Requests\HomeContent;

use App\Integrations\Images\Enums\ImageProfile;
use App\Integrations\Images\Rules\ImageRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateHomeContentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * PATCH: every field is optional ("sometimes"), and only the fields sent are changed.
     * The About form sends about_text and about_image, the Mission form sends mission, and so on.
     * With an image, the frontend sends POST with _method=PATCH (PHP reads files only on POST).
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'about_text' => ['sometimes', 'nullable', 'string', 'max:10000'],
            'about_image' => ImageRule::optional(ImageProfile::Standard),
            'mission' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'vision' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'services_section_title' => ['sometimes', 'required', 'string', 'max:255'],
            'extra_services_background' => ImageRule::optional(ImageProfile::FullWidth),
        ];
    }
}
