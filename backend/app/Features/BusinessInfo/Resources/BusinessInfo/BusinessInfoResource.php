<?php

namespace App\Features\BusinessInfo\Resources\BusinessInfo;

use App\Features\BusinessInfo\Enums\ContactDetailType;
use App\Features\BusinessInfo\Resources\ContactDetails\ContactDetailResource;
use App\Features\BusinessInfo\Resources\Phones\PhoneResource;
use App\Features\BusinessInfo\Resources\SocialLinks\SocialLinkResource;
use App\Features\BusinessInfo\Resources\WorkingHours\WorkingHourResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * All business info in one response. Built from the array BusinessInfoService loads.
 * Emails and locations are split out of contact_details, keeping their order.
 */
class BusinessInfoResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $contactDetails = $this->resource['contact_details'];

        return [
            'phones' => PhoneResource::collection($this->resource['phones']),
            'emails' => ContactDetailResource::collection($contactDetails->where('type', ContactDetailType::Email)->values()),
            'locations' => ContactDetailResource::collection($contactDetails->where('type', ContactDetailType::Location)->values()),
            'social_links' => SocialLinkResource::collection($this->resource['social_links']),
            'working_hours' => WorkingHourResource::collection($this->resource['working_hours']),
        ];
    }
}
