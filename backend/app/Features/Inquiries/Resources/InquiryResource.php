<?php

namespace App\Features\Inquiries\Resources\Inquiries;

use App\Features\Inquiries\Models\Inquiry;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * spa_service is null when no service was chosen or the service was deleted.
 *
 * @mixin Inquiry
 */
class InquiryResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'inquiry_id' => $this->inquiry_id,
            'name' => $this->name,
            'email' => $this->email,
            'country_code' => $this->country_code,
            'phone' => $this->phone,
            'spa_service' => $this->spaService === null ? null : [
                'spa_service_id' => $this->spaService->spa_service_id,
                'name' => $this->spaService->name,
            ],
            'message' => $this->message,
            'is_read' => $this->is_read,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
