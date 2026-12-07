<?php

namespace App\Features\BusinessInfo\Requests\SocialLinks;

use App\Features\BusinessInfo\Enums\SocialPlatform;
use App\Features\BusinessInfo\Models\SocialLink;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSocialLinkRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Only the platforms in SocialPlatform, each linked once.
     *
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var SocialLink $socialLink */
        $socialLink = $this->route('socialLink');

        return [
            'platform' => ['required', Rule::enum(SocialPlatform::class), Rule::unique('social_links', 'platform')->ignoreModel($socialLink)],
            'url' => ['required', 'string', 'max:2048', 'url:http,https'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'platform.enum' => 'The platform must be one of: '.SocialPlatform::list().'.',
            'platform.unique' => 'This platform is already linked. Edit its link instead.',
        ];
    }
}
