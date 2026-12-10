<?php

namespace App\Features\SpaServices\Resources\SpaServices;

use App\Features\SpaServices\Models\SpaService;
use App\Integrations\Images\Services\ImageService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * One service in the list: only what a service card shows. The details page uses SpaServiceResource.
 *
 * @mixin SpaService
 */
class SpaServiceSummaryResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'spa_service_id' => $this->spa_service_id,
            'name' => $this->name,
            'short_description' => $this->short_description,
            'main_image_url' => resolve(ImageService::class)->url($this->main_image_path),
            'sort_order' => $this->sort_order,
        ];
    }
}
