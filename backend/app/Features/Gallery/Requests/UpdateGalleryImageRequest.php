<?php

namespace App\Features\Gallery\Requests\GalleryImages;

use App\Integrations\Images\Enums\ImageProfile;
use App\Integrations\Images\Rules\ImageRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateGalleryImageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * PATCH: change the service, the image, or both; only what is sent changes.
     * With an image, the frontend sends POST with _method=PATCH (PHP reads files only on POST).
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'spa_service_id' => ['sometimes', 'required', 'integer', Rule::exists('spa_services', 'spa_service_id')],
            'image' => ImageRule::optional(ImageProfile::Standard),
        ];
    }
}
