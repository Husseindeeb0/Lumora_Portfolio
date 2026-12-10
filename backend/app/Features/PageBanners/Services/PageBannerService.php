<?php

namespace App\Features\PageBanners\Services;

use App\Features\PageBanners\Models\PageBanner;
use App\Integrations\Images\DTOs\StoredImage;
use App\Integrations\Images\Enums\ImageProfile;
use App\Integrations\Images\Services\ImageService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\UploadedFile;

/**
 * The four predefined page banners. Rows are never added or deleted; only the image changes.
 */
class PageBannerService
{
    private const IMAGE_FOLDER = 'page-banners';

    public function __construct(
        private readonly ImageService $images,
    ) {}

    /**
     * @return Collection<int, PageBanner>
     */
    public function getPageBanners(): Collection
    {
        return PageBanner::query()->orderBy('page_banner_id')->get();
    }

    public function updatePageBanner(PageBanner $pageBanner, UploadedFile $image): PageBanner
    {
        $this->images->replace($image, ImageProfile::FullWidth, self::IMAGE_FOLDER, $pageBanner->image_file_id, function (StoredImage $stored) use ($pageBanner) {
            $pageBanner->update([
                'image_path' => $stored->path,
                'image_file_id' => $stored->fileId,
            ]);
        });

        return $pageBanner;
    }
}
