<?php

use App\Features\Auth\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    // Public routes
    // The per-IP limit (defined in AppServiceProvider) also slows down guessing across many emails.
    Route::post('login', [AuthController::class, 'login'])->middleware('throttle:login');

    // Admin routes
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('me', [AuthController::class, 'me']);
    });
});
