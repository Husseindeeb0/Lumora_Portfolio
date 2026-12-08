<?php

namespace App\Features\Gallery\Controllers;

use App\Features\Gallery\DTOs\GalleryImages\CreateGalleryImageData;
use App\Features\Gallery\DTOs\GalleryImages\UpdateGalleryImageData;
use App\Features\Gallery\Models\GalleryImage;
use App\Features\Gallery\Requests\GalleryImages\StoreGalleryImageRequest;
use App\Features\Gallery\Requests\GalleryImages\UpdateGalleryImageRequest;
use App\Features\Gallery\Resources\GalleryImages\GalleryImageResource;
use App\Features\Gallery\Services\GalleryImageService;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

/**
 * Admin: gallery images.
 */
class GalleryImageController extends Controller
{
    public function __construct(
        private readonly GalleryImageService $galleryImageService,
    ) {}

    public function index(): AnonymousResourceCollection
    {
        return GalleryImageResource::collection($this->galleryImageService->getGalleryImages());
    }

    public function store(StoreGalleryImageRequest $request): JsonResponse
    {
        $galleryImage = $this->galleryImageService->createGalleryImage(CreateGalleryImageData::fromRequest($request));

        return (new GalleryImageResource($galleryImage))->response()->setStatusCode(201);
    }

    /**
     * PATCH. With an image it is sent as POST with _method=PATCH.
     */
    public function update(UpdateGalleryImageRequest $request, GalleryImage $galleryImage): GalleryImageResource
    {
        $galleryImage = $this->galleryImageService->updateGalleryImage($galleryImage, UpdateGalleryImageData::fromRequest($request));

        return new GalleryImageResource($galleryImage);
    }

    public function destroy(GalleryImage $galleryImage): Response
    {
        $this->galleryImageService->deleteGalleryImage($galleryImage);

        return response()->noContent();
    }
}
