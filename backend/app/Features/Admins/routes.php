<?php

use App\Features\Admins\Controllers\AdminController;
use Illuminate\Support\Facades\Route;

// Admin routes: any logged-in admin can manage all admins, including their own profile.
// There is no public sign-up.
Route::middleware('auth:sanctum')->prefix('admins')->group(function () {
    Route::get('/', [AdminController::class, 'index']);
    Route::post('/', [AdminController::class, 'store']);
    Route::get('{admin}', [AdminController::class, 'show']);
    Route::patch('{admin}', [AdminController::class, 'update']);
    Route::delete('{admin}', [AdminController::class, 'destroy']);
});
