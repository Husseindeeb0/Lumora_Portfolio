<?php

namespace App\Features\Gallery\Services;

use App\Features\Gallery\Models\GalleryImage;
use App\Features\Gallery\Resources\GalleryImages\GalleryImageResource;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * The public gallery page: every image with its service, cached like the homepage.
 * SpaServices must call clearCache() too when a service's name changes.
 */
class GalleryPageService
{
    private const CACHE_KEY = 'gallery_page';

    /**
     * The finished JSON body of GET /gallery (plain arrays only in the cache, see HomePageService).
     *
     * @return array<string, mixed>
     */
    public function getGalleryPage(): array
    {
        return Cache::rememberForever(self::CACHE_KEY, function () {
            $images = GalleryImage::query()
                ->with('spaService:spa_service_id,name')
                ->latest('gallery_image_id')
                ->get();

            return GalleryImageResource::collection($images)->response()->getData(true);
        });
    }

    /**
     * Runs after the transaction commits.
     */
    public function clearCache(): void
    {
        DB::afterCommit(fn () => Cache::forget(self::CACHE_KEY));
    }
}
