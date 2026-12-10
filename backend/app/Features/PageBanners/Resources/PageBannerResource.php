<?php

namespace App\Features\PageBanners\Resources;

use App\Features\PageBanners\Models\PageBanner;
use App\Integrations\Images\Services\ImageService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * image_url is null until the admin uploads a banner.
 *
 * @mixin PageBanner
 */
class PageBannerResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'key' => $this->key,
            'title' => $this->title,
            'image_url' => resolve(ImageService::class)->url($this->image_path),
        ];
    }
}
