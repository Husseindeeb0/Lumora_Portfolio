<?php

namespace App\Features\HomeContent\Controllers;

use App\Features\HomeContent\DTOs\HomeContent\UpdateHomeContentData;
use App\Features\HomeContent\Requests\HomeContent\UpdateHomeContentRequest;
use App\Features\HomeContent\Resources\HomeContent\HomeContentResource;
use App\Features\HomeContent\Services\HomeContentService;
use App\Http\Controllers\Controller;

/**
 * Admin: the single home_contents row.
 */
class HomeContentController extends Controller
{
    public function __construct(
        private readonly HomeContentService $homeContentService,
    ) {}

    public function show(): HomeContentResource
    {
        return new HomeContentResource($this->homeContentService->getHomeContent());
    }

    /**
     * PATCH: texts and images together. With an image it is sent as POST with _method=PATCH.
     */
    public function update(UpdateHomeContentRequest $request): HomeContentResource
    {
        $content = $this->homeContentService->updateHomeContent(UpdateHomeContentData::fromRequest($request));

        return new HomeContentResource($content);
    }
}
