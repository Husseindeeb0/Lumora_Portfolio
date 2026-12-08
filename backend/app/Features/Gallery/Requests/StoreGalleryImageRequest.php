<?php

namespace App\Features\Gallery\Requests\GalleryImages;

use App\Integrations\Images\Enums\ImageProfile;
use App\Integrations\Images\Rules\ImageRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreGalleryImageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * One image per request, linked to an existing service.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'spa_service_id' => ['required', 'integer', Rule::exists('spa_services', 'spa_service_id')],
            'image' => ImageRule::required(ImageProfile::Standard),
        ];
    }
}
