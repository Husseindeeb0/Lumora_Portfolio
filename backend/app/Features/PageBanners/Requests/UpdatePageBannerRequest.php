<?php

namespace App\Features\PageBanners\Requests;

use App\Integrations\Images\Enums\ImageProfile;
use App\Integrations\Images\Rules\ImageRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdatePageBannerRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Only the image is editable. Sent as POST with _method=PATCH (PHP reads files only on POST).
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'image' => ImageRule::required(ImageProfile::FullWidth),
        ];
    }
}
