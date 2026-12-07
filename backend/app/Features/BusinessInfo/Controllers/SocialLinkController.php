<?php

namespace App\Features\BusinessInfo\Controllers;

use App\Features\BusinessInfo\DTOs\SocialLinks\SocialLinkData;
use App\Features\BusinessInfo\Models\SocialLink;
use App\Features\BusinessInfo\Requests\SocialLinks\ReorderSocialLinksRequest;
use App\Features\BusinessInfo\Requests\SocialLinks\StoreSocialLinkRequest;
use App\Features\BusinessInfo\Requests\SocialLinks\UpdateSocialLinkRequest;
use App\Features\BusinessInfo\Resources\SocialLinks\SocialLinkResource;
use App\Features\BusinessInfo\Services\SocialLinkService;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

/**
 * Admin: social media links.
 */
class SocialLinkController extends Controller
{
    public function __construct(
        private readonly SocialLinkService $socialLinkService,
    ) {}

    public function index(): AnonymousResourceCollection
    {
        return SocialLinkResource::collection($this->socialLinkService->getSocialLinks());
    }

    public function store(StoreSocialLinkRequest $request): JsonResponse
    {
        $socialLink = $this->socialLinkService->createSocialLink(SocialLinkData::fromRequest($request));

        return (new SocialLinkResource($socialLink))->response()->setStatusCode(201);
    }

    public function update(UpdateSocialLinkRequest $request, SocialLink $socialLink): SocialLinkResource
    {
        $socialLink = $this->socialLinkService->updateSocialLink($socialLink, SocialLinkData::fromRequest($request));

        return new SocialLinkResource($socialLink);
    }

    public function destroy(SocialLink $socialLink): Response
    {
        $this->socialLinkService->deleteSocialLink($socialLink);

        return response()->noContent();
    }

    /**
     * Not one of Laravel's resource names: saves a new order for the whole list.
     */
    public function reorder(ReorderSocialLinksRequest $request): AnonymousResourceCollection
    {
        return SocialLinkResource::collection($this->socialLinkService->reorderSocialLinks($request->validated('ids')));
    }
}
