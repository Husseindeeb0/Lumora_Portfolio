<?php

use App\Features\Gallery\Controllers\GalleryImageController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::get('gallery-images', [GalleryImageController::class, 'index']);

// Admin routes
Route::middleware('auth:sanctum')->group(function () {
    Route::prefix('gallery-images')->group(function () {
        Route::post('/', [GalleryImageController::class, 'store']);
        // With an image, sent as POST with _method=PATCH.
        Route::patch('{galleryImage}', [GalleryImageController::class, 'update']);
        Route::delete('{galleryImage}', [GalleryImageController::class, 'destroy']);
    });
});
