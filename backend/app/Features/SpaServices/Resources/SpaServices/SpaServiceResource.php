<?php

namespace App\Features\SpaServices\Resources\SpaServices;

use App\Features\SpaServices\Models\SpaService;
use App\Features\SpaServices\Resources\ServiceBenefits\ServiceBenefitResource;
use App\Integrations\Images\Services\ImageService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * One service with all its details and its benefits (loaded with with('benefits')).
 *
 * @mixin SpaService
 */
class SpaServiceResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $images = resolve(ImageService::class);

        return [
            'spa_service_id' => $this->spa_service_id,
            'name' => $this->name,
            'short_description' => $this->short_description,
            'long_description' => $this->long_description,
            'main_image_url' => $images->url($this->main_image_path),
            'side_image_url' => $images->url($this->side_image_path),
            'sort_order' => $this->sort_order,
            'benefits' => ServiceBenefitResource::collection($this->whenLoaded('benefits')),
        ];
    }
}
