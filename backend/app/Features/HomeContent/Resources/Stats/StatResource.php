<?php

namespace App\Features\HomeContent\Resources\Stats;

use App\Features\HomeContent\Models\Stat;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * The frontend picks each stat's fixed icon and title by its key.
 *
 * @mixin Stat
 */
class StatResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'key' => $this->key,
            'value' => $this->value,
        ];
    }
}
