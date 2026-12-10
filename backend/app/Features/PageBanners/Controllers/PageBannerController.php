<?php

namespace App\Features\PageBanners\Controllers;

use App\Features\PageBanners\Models\PageBanner;
use App\Features\PageBanners\Requests\UpdatePageBannerRequest;
use App\Features\PageBanners\Resources\PageBannerResource;
use App\Features\PageBanners\Services\PageBannerService;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/**
 * Public: all page banners. Admin: change one banner's image, found by its key.
 */
class PageBannerController
{
    public function __construct(
        private readonly PageBannerService $pageBannerService,
    ) {}

    public function index(): AnonymousResourceCollection
    {
        return PageBannerResource::collection($this->pageBannerService->getPageBanners());
    }

    /**
     * PATCH, sent as POST with _method=PATCH because it carries an image.
     */
    public function update(UpdatePageBannerRequest $request, PageBanner $pageBanner): PageBannerResource
    {
        return new PageBannerResource($this->pageBannerService->updatePageBanner($pageBanner, $request->file('image')));
    }
}
