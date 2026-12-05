<?php

namespace App\Features\HomeContent\Resources\HomePage;

use App\Features\HomeContent\Enums\SliderType;
use App\Features\HomeContent\Resources\ExtraServices\ExtraServiceResource;
use App\Features\HomeContent\Resources\HomeContent\HomeContentResource;
use App\Features\HomeContent\Resources\Sliders\SliderResource;
use App\Features\HomeContent\Resources\Stats\StatResource;
use App\Features\HomeContent\Resources\WorkSteps\WorkStepResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The whole public homepage in one response. Built from the array HomePageService loads.
 */
class HomePageResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $sliders = $this->resource['sliders'];

        return [
            'content' => $this->resource['content'] ? new HomeContentResource($this->resource['content']) : null,
            'sliders' => [
                'desktop' => SliderResource::collection($sliders->where('type', SliderType::Desktop)->values()),
                'mobile' => SliderResource::collection($sliders->where('type', SliderType::Mobile)->values()),
            ],
            'work_steps' => WorkStepResource::collection($this->resource['work_steps']),
            'stats' => StatResource::collection($this->resource['stats']),
            'extra_services' => ExtraServiceResource::collection($this->resource['extra_services']),
        ];
    }
}
