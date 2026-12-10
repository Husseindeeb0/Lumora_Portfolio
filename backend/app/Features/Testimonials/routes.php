<?php

use App\Features\Testimonials\Controllers\TestimonialController;
use Illuminate\Support\Facades\Route;

// Public routes: anyone can send a testimonial, limited per IP address (limiter in RateLimitServiceProvider).
Route::post('testimonials', [TestimonialController::class, 'store'])->middleware('throttle:testimonials');

// Admin routes
Route::middleware('auth:sanctum')->group(function () {
    Route::prefix('testimonials')->group(function () {
        Route::get('/', [TestimonialController::class, 'index']);
        Route::get('{testimonial}', [TestimonialController::class, 'show']);
        Route::patch('{testimonial}', [TestimonialController::class, 'update']);
        Route::delete('{testimonial}', [TestimonialController::class, 'destroy']);
    });
});
