<?php

namespace App\Features\Admins\Controllers;

use App\Features\Admins\DTOs\CreateAdminData;
use App\Features\Admins\DTOs\UpdateAdminData;
use App\Features\Admins\Models\Admin;
use App\Features\Admins\Requests\StoreAdminRequest;
use App\Features\Admins\Requests\UpdateAdminRequest;
use App\Features\Admins\Resources\AdminResource;
use App\Features\Admins\Services\AdminService;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class AdminController extends Controller
{
    public function __construct(
        private readonly AdminService $adminService,
    ) {}

    public function index(): AnonymousResourceCollection
    {
        return AdminResource::collection($this->adminService->getAdmins());
    }

    public function store(StoreAdminRequest $request): JsonResponse
    {
        $admin = $this->adminService->createAdmin(CreateAdminData::fromRequest($request));

        return (new AdminResource($admin))->response()->setStatusCode(201);
    }

    public function show(Admin $admin): AdminResource
    {
        return new AdminResource($admin);
    }

    public function update(UpdateAdminRequest $request, Admin $admin): AdminResource
    {
        $currentSessionId = $request->hasSession() ? $request->session()->getId() : null;

        $admin = $this->adminService->updateAdmin($admin, UpdateAdminData::fromRequest($request), $currentSessionId);

        return new AdminResource($admin);
    }

    public function destroy(Request $request, Admin $admin): Response
    {
        $this->adminService->deleteAdmin($admin, $request->user());

        return response()->noContent();
    }
}
