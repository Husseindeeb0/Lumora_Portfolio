<?php

namespace App\Features\HomeContent\Services;

use App\Features\HomeContent\Models\ExtraService;
use App\Features\HomeContent\Models\HomeContent;
use App\Features\HomeContent\Models\Slider;
use App\Features\HomeContent\Models\Stat;
use App\Features\HomeContent\Models\WorkStep;
use App\Features\HomeContent\Resources\HomePage\HomePageResource;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * The public homepage: everything from the five tables in one response.
 * It is cached because it is read on every visit and changes rarely.
 */
class HomePageService
{
    private const CACHE_KEY = 'home_page';

    /**
     * The finished JSON body of GET /home. The cache keeps plain arrays only
     * (config/cache.php does not allow PHP objects in the cache), so the response itself is cached.
     *
     * @return array<string, mixed>
     */
    public function getHomePage(): array
    {
        return Cache::rememberForever(self::CACHE_KEY, function () {
            $page = [
                'content' => HomeContent::query()->first(),
                'sliders' => Slider::query()->orderBy('sort_order')->get(),
                'work_steps' => WorkStep::query()->orderBy('sort_order')->get(),
                'stats' => Stat::query()->get(),
                'extra_services' => ExtraService::query()->orderBy('extra_service_id')->get(),
            ];

            return (new HomePageResource($page))->response()->getData(true);
        });
    }

    /**
     * Called by every service that changes homepage data. It runs after the transaction commits,
     * so the next visitor never gets a cache rebuilt from data that was rolled back.
     */
    public function clearCache(): void
    {
        DB::afterCommit(fn () => Cache::forget(self::CACHE_KEY));
    }
}
