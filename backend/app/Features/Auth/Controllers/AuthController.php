<?php

namespace App\Features\Auth\Controllers;

use App\Features\Admins\Resources\AdminResource;
use App\Features\Auth\DTOs\LoginData;
use App\Features\Auth\Requests\LoginRequest;
use App\Features\Auth\Services\AuthService;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class AuthController extends Controller
{
    public function __construct(
        private readonly AuthService $authService,
    ) {}

    public function login(LoginRequest $request): AdminResource
    {
        // Only the frontend (SANCTUM_STATEFUL_DOMAINS) gets a session, and login needs one.
        abort_unless($request->hasSession(), 403, 'Login is only allowed from the Lumora dashboard.');

        $admin = $this->authService->login(LoginData::fromRequest($request), $request->session());

        return new AdminResource($admin);
    }

    public function logout(Request $request): Response
    {
        $this->authService->logout($request->session());

        return response()->noContent();
    }

    public function me(Request $request): AdminResource
    {
        return new AdminResource($request->user());
    }
}
