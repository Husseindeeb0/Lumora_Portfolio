<?php

use App\Features\Inquiries\Controllers\InquiryController;
use Illuminate\Support\Facades\Route;

// Public routes: the contact form, limited per IP address (limiter in RateLimitServiceProvider).
Route::post('inquiries', [InquiryController::class, 'store'])->middleware('throttle:inquiries');

// Admin routes
Route::middleware('auth:sanctum')->group(function () {
    Route::prefix('inquiries')->group(function () {
        Route::get('/', [InquiryController::class, 'index']);
        Route::get('{inquiry}', [InquiryController::class, 'show']);
        Route::patch('{inquiry}', [InquiryController::class, 'update']);
        Route::delete('{inquiry}', [InquiryController::class, 'destroy']);
    });
});
