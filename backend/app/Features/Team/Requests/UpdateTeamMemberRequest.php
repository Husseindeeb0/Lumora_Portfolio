<?php

namespace App\Features\Team\Requests;

use App\Integrations\Images\Enums\ImageProfile;
use App\Integrations\Images\Rules\ImageRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateTeamMemberRequest extends FormRequest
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
            'name' => ['sometimes', 'required', 'string', 'max:100'],
            'role' => ['sometimes', 'required', 'string', 'max:100'],
            'image' => ImageRule::optional(ImageProfile::Standard),
        ];
    }
}
