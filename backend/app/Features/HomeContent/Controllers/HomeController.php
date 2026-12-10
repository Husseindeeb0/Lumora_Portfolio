<?php

namespace App\Features\HomeContent\Controllers;

use App\Features\HomeContent\Services\HomePageService;
use Illuminate\Http\JsonResponse;

/**
 * Public: the whole homepage in one request.
 */
class HomeController
{
    public function __construct(
        private readonly HomePageService $homePageService,
    ) {}

    public function show(): JsonResponse
    {
        return response()->json($this->homePageService->getHomePage());
    }
}
