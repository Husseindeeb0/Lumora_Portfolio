<?php

namespace App\Features\BusinessInfo\Resources\Phones;

use App\Features\BusinessInfo\Models\Phone;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Phone
 */
class PhoneResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'phone_id' => $this->phone_id,
            'number' => $this->number,
            'is_primary' => $this->is_primary,
            'sort_order' => $this->sort_order,
        ];
    }
}
