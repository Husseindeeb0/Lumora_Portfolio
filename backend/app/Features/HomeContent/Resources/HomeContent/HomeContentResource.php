<?php

namespace App\Features\HomeContent\Resources\HomeContent;

use App\Features\HomeContent\Models\HomeContent;
use App\Integrations\Images\Services\ImageService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin HomeContent
 */
class HomeContentResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $images = resolve(ImageService::class);

        return [
            'about_text' => $this->about_text,
            'about_image_url' => $images->url($this->about_image_path),
            'mission' => $this->mission,
            'vision' => $this->vision,
            'services_section_title' => $this->services_section_title,
            'extra_services_background_url' => $images->url($this->extra_services_background_path),
        ];
    }
}
