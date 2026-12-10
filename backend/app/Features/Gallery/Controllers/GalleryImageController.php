<?php

namespace App\Features\Gallery\Controllers;

use App\Features\Gallery\DTOs\CreateGalleryImageData;
use App\Features\Gallery\DTOs\UpdateGalleryImageData;
use App\Features\Gallery\Models\GalleryImage;
use App\Features\Gallery\Requests\StoreGalleryImageRequest;
use App\Features\Gallery\Requests\UpdateGalleryImageRequest;
use App\Features\Gallery\Resources\GalleryImageResource;
use App\Features\Gallery\Services\GalleryImageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

/**
 * Public: every gallery image (cached, no pagination). Admin: add, edit, delete.
 */
class GalleryImageController
{
    public function __construct(
        private readonly GalleryImageService $galleryImageService,
    ) {}

    public function index(): JsonResponse
    {
        return response()->json($this->galleryImageService->getGalleryImages());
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
