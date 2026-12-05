<?php

namespace App\Features\HomeContent\Resources\Sliders;

use App\Features\HomeContent\Models\Slider;
use App\Integrations\Images\ImageManager;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Slider
 */
class SliderResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'slider_id' => $this->slider_id,
            'type' => $this->type,
            'image_url' => resolve(ImageManager::class)->url($this->image),
            'sort_order' => $this->sort_order,
        ];
    }
}
