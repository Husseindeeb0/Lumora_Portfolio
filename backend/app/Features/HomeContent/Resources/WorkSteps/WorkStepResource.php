<?php

namespace App\Features\HomeContent\Resources\WorkSteps;

use App\Features\HomeContent\Models\WorkStep;
use App\Integrations\Images\Services\ImageService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin WorkStep
 */
class WorkStepResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'work_step_id' => $this->work_step_id,
            'title' => $this->title,
            'description' => $this->description,
            'image_url' => resolve(ImageService::class)->url($this->image_path),
            'sort_order' => $this->sort_order,
        ];
    }
}
