<?php

use App\Features\Collection\Controllers\ProductController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::get('products', [ProductController::class, 'index']);

// Admin routes
Route::middleware('auth:sanctum')->group(function () {
    Route::prefix('products')->group(function () {
        Route::post('/', [ProductController::class, 'store']);
        // Before '{product}', so "order" is not read as a product ID.
        Route::put('order', [ProductController::class, 'reorder']);
        // With an image, sent as POST with _method=PATCH.
        Route::patch('{product}', [ProductController::class, 'update']);
        Route::delete('{product}', [ProductController::class, 'destroy']);
    });
});
