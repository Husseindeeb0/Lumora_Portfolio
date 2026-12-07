<?php

namespace App\Features\BusinessInfo\Services;

use App\Features\BusinessInfo\Models\ContactDetail;
use App\Features\BusinessInfo\Models\Phone;
use App\Features\BusinessInfo\Models\SocialLink;
use App\Features\BusinessInfo\Models\WorkingHour;
use App\Features\BusinessInfo\Resources\BusinessInfo\BusinessInfoResource;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * Everything visitors need to reach the business (footer and Contact page), cached like the homepage.
 */
class BusinessInfoService
{
    private const CACHE_KEY = 'business_info';

    /**
     * The finished JSON body of GET /business-info. The cache keeps plain arrays only, so the response
     * itself is cached (see HomePageService).
     *
     * @return array<string, mixed>
     */
    public function getBusinessInfo(): array
    {
        return Cache::rememberForever(self::CACHE_KEY, function () {
            $info = [
                'phones' => Phone::query()->orderBy('sort_order')->get(),
                'contact_details' => ContactDetail::query()->orderBy('sort_order')->get(),
                'social_links' => SocialLink::query()->orderBy('sort_order')->get(),
                'working_hours' => WorkingHour::query()->orderBy('day')->get(),
            ];

            return (new BusinessInfoResource($info))->response()->getData(true);
        });
    }

    /**
     * Called by every BusinessInfo service that changes data, after the transaction commits.
     */
    public function clearCache(): void
    {
        DB::afterCommit(fn () => Cache::forget(self::CACHE_KEY));
    }
}
