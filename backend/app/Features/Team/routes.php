<?php

use App\Features\Team\Controllers\TeamMemberController;
use Illuminate\Support\Facades\Route;

// Public routes
Route::get('team-members', [TeamMemberController::class, 'index']);

// Admin routes
Route::middleware('auth:sanctum')->group(function () {
    Route::prefix('team-members')->group(function () {
        Route::post('/', [TeamMemberController::class, 'store']);
        // With an image, sent as POST with _method=PATCH.
        Route::patch('{teamMember}', [TeamMemberController::class, 'update']);
        Route::delete('{teamMember}', [TeamMemberController::class, 'destroy']);
    });
});
