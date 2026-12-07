<?php

use App\Features\BusinessInfo\Controllers\BusinessInfoController;
use App\Features\BusinessInfo\Controllers\ContactDetailController;
use App\Features\BusinessInfo\Controllers\PhoneController;
use App\Features\BusinessInfo\Controllers\SocialLinkController;
use App\Features\BusinessInfo\Controllers\WorkingHourController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::get('business-info', [BusinessInfoController::class, 'show']);

// Admin routes. Each "order" route comes before "{id}", so "order" is never read as an ID.
Route::middleware('auth:sanctum')->group(function () {
    Route::prefix('phones')->group(function () {
        Route::get('/', [PhoneController::class, 'index']);
        Route::post('/', [PhoneController::class, 'store']);
        Route::put('order', [PhoneController::class, 'reorder']);
        Route::put('{phone}', [PhoneController::class, 'update']);
        Route::delete('{phone}', [PhoneController::class, 'destroy']);
    });

    Route::prefix('contact-details')->group(function () {
        Route::get('/', [ContactDetailController::class, 'index']);
        Route::post('/', [ContactDetailController::class, 'store']);
        Route::put('order', [ContactDetailController::class, 'reorder']);
        Route::put('{contactDetail}', [ContactDetailController::class, 'update']);
        Route::delete('{contactDetail}', [ContactDetailController::class, 'destroy']);
    });

    Route::prefix('social-links')->group(function () {
        Route::get('/', [SocialLinkController::class, 'index']);
        Route::post('/', [SocialLinkController::class, 'store']);
        Route::put('order', [SocialLinkController::class, 'reorder']);
        Route::put('{socialLink}', [SocialLinkController::class, 'update']);
        Route::delete('{socialLink}', [SocialLinkController::class, 'destroy']);
    });

    Route::prefix('working-hours')->group(function () {
        Route::get('/', [WorkingHourController::class, 'index']);
        Route::post('/', [WorkingHourController::class, 'store']);
        Route::put('{workingHour}', [WorkingHourController::class, 'update']);
        Route::delete('{workingHour}', [WorkingHourController::class, 'destroy']);
    });
});
