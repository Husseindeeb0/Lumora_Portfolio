<?php

use App\Features\Gallery\Controllers\GalleryController;
use App\Features\Gallery\Controllers\GalleryImageController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::get('gallery', [GalleryController::class, 'show']);

// Admin routes
Route::middleware('auth:sanctum')->group(function () {
    Route::prefix('gallery-images')->group(function () {
        Route::get('/', [GalleryImageController::class, 'index']);
        Route::post('/', [GalleryImageController::class, 'store']);
        // With an image, sent as POST with _method=PATCH.
        Route::patch('{galleryImage}', [GalleryImageController::class, 'update']);
        Route::delete('{galleryImage}', [GalleryImageController::class, 'destroy']);
    });
});
