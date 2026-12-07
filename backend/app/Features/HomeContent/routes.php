<?php

use App\Features\HomeContent\Controllers\ExtraServiceController;
use App\Features\HomeContent\Controllers\HomeContentController;
use App\Features\HomeContent\Controllers\HomeController;
use App\Features\HomeContent\Controllers\SliderController;
use App\Features\HomeContent\Controllers\StatController;
use App\Features\HomeContent\Controllers\WorkStepController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::get('home', [HomeController::class, 'show']);

// Admin routes
Route::middleware('auth:sanctum')->group(function () {
    Route::prefix('home-content')->group(function () {
        Route::get('/', [HomeContentController::class, 'show']);
        // Texts and images together; with an image, sent as POST with _method=PATCH.
        Route::patch('/', [HomeContentController::class, 'update']);
    });

    Route::prefix('sliders')->group(function () {
        Route::get('/', [SliderController::class, 'index']);
        Route::post('/', [SliderController::class, 'store']);
        // Before '{slider}', so "order" is not read as a slider ID.
        Route::put('order', [SliderController::class, 'reorder']);
        Route::put('{slider}', [SliderController::class, 'update']);
        Route::delete('{slider}', [SliderController::class, 'destroy']);
    });

    Route::prefix('work-steps')->group(function () {
        Route::get('/', [WorkStepController::class, 'index']);
        Route::put('{workStep}', [WorkStepController::class, 'update']);
    });

    Route::prefix('stats')->group(function () {
        Route::get('/', [StatController::class, 'index']);
        Route::put('/', [StatController::class, 'update']);
    });

    Route::prefix('extra-services')->group(function () {
        Route::get('/', [ExtraServiceController::class, 'index']);
        Route::post('/', [ExtraServiceController::class, 'store']);
        Route::put('{extraService}', [ExtraServiceController::class, 'update']);
        Route::delete('{extraService}', [ExtraServiceController::class, 'destroy']);
    });
});
