<?php

namespace App\Features\Gallery\Controllers;

use App\Features\Gallery\Services\GalleryPageService;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

/**
 * Public: the whole gallery in one request (no pagination: a spa gallery has tens of images).
 */
class GalleryController extends Controller
{
    public function __construct(
        private readonly GalleryPageService $galleryPageService,
    ) {}

    public function show(): JsonResponse
    {
        return response()->json($this->galleryPageService->getGalleryPage());
    }
}
