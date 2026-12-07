<?php

namespace App\Features\BusinessInfo\DTOs\SocialLinks;

use App\Features\BusinessInfo\Enums\SocialPlatform;
use App\Features\BusinessInfo\Requests\SocialLinks\StoreSocialLinkRequest;
use App\Features\BusinessInfo\Requests\SocialLinks\UpdateSocialLinkRequest;

/**
 * Used for both adding and editing a social link, which take the same fields.
 */
final readonly class SocialLinkData
{
    public function __construct(
        public SocialPlatform $platform,
        public string $url,
    ) {}

    public static function fromRequest(StoreSocialLinkRequest|UpdateSocialLinkRequest $request): self
    {
        return new self(
            platform: SocialPlatform::from($request->validated('platform')),
            url: $request->validated('url'),
        );
    }
}
