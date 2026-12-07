<?php

namespace App\Features\BusinessInfo\Resources\ContactDetails;

use App\Features\BusinessInfo\Models\ContactDetail;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin ContactDetail
 */
class ContactDetailResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'contact_detail_id' => $this->contact_detail_id,
            'type' => $this->type,
            'value' => $this->value,
            'sort_order' => $this->sort_order,
        ];
    }
}
