<?php

namespace App\Features\BusinessInfo\Resources\SocialLinks;

use App\Features\BusinessInfo\Models\SocialLink;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The frontend picks the platform's icon by its value (e.g. "instagram").
 *
 * @mixin SocialLink
 */
class SocialLinkResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'social_link_id' => $this->social_link_id,
            'platform' => $this->platform,
            'url' => $this->url,
            'sort_order' => $this->sort_order,
        ];
    }
}
