<?php

namespace App\Features\Gallery\Resources\GalleryImages;

use App\Features\Gallery\Models\GalleryImage;
use App\Integrations\Images\Services\ImageService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The service name is included for the gallery's filter tabs (loaded with with('spaService')).
 *
 * @mixin GalleryImage
 */
class GalleryImageResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'gallery_image_id' => $this->gallery_image_id,
            'spa_service' => $this->whenLoaded('spaService', fn () => [
                'spa_service_id' => $this->spaService->spa_service_id,
                'name' => $this->spaService->name,
            ]),
            'image_url' => resolve(ImageService::class)->url($this->image_path),
        ];
    }
}
