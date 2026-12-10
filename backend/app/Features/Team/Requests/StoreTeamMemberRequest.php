<?php

namespace App\Features\Team\Requests;

use App\Integrations\Images\Enums\ImageProfile;
use App\Integrations\Images\Rules\ImageRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreTeamMemberRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'role' => ['required', 'string', 'max:100'],
            'image' => ImageRule::required(ImageProfile::Standard),
        ];
    }
}
