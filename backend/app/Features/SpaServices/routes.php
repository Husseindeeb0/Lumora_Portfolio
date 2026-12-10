<?php

use App\Features\SpaServices\Controllers\ServiceBenefitController;
use App\Features\SpaServices\Controllers\SpaServiceController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::get('spa-services', [SpaServiceController::class, 'index']);
Route::get('spa-services/{spaService}', [SpaServiceController::class, 'show'])->whereNumber('spaService');

// Admin routes
Route::middleware('auth:sanctum')->group(function () {
    Route::prefix('spa-services')->group(function () {
        Route::post('/', [SpaServiceController::class, 'store']);
        // Before '{spaService}', so "order" is not read as a service ID.
        Route::put('order', [SpaServiceController::class, 'reorder']);
        // With an image, sent as POST with _method=PATCH.
        Route::patch('{spaService}', [SpaServiceController::class, 'update']);
        Route::delete('{spaService}', [SpaServiceController::class, 'destroy']);

        // scopeBindings: {benefit} must belong to {spaService}, otherwise 404 (prevents IDOR).
        Route::prefix('{spaService}/benefits')->scopeBindings()->group(function () {
            Route::get('/', [ServiceBenefitController::class, 'index']);
            Route::post('/', [ServiceBenefitController::class, 'store']);
            Route::put('order', [ServiceBenefitController::class, 'reorder']);
            Route::patch('{benefit}', [ServiceBenefitController::class, 'update']);
            Route::delete('{benefit}', [ServiceBenefitController::class, 'destroy']);
        });
    });
});
