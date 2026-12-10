<?php

use App\Features\PageBanners\Controllers\PageBannerController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::get('page-banners', [PageBannerController::class, 'index']);

// Admin routes
Route::middleware('auth:sanctum')->group(function () {
    // Found by key, e.g. /page-banners/gallery. Sent as POST with _method=PATCH.
    Route::patch('page-banners/{pageBanner:key}', [PageBannerController::class, 'update']);
});
