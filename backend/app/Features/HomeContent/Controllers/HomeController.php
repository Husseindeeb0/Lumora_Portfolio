<?php

namespace App\Features\HomeContent\Controllers;

use App\Features\HomeContent\Services\HomePageService;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

/**
 * Public: the whole homepage in one request.
 */
class HomeController extends Controller
{
    public function __construct(
        private readonly HomePageService $homePageService,
    ) {}

    public function show(): JsonResponse
    {
        return response()->json($this->homePageService->getHomePage());
    }
}
