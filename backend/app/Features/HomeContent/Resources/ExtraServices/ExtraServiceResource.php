<?php

namespace App\Features\HomeContent\Resources\ExtraServices;

use App\Features\HomeContent\Models\ExtraService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin ExtraService
 */
class ExtraServiceResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'extra_service_id' => $this->extra_service_id,
            'name' => $this->name,
        ];
    }
}
