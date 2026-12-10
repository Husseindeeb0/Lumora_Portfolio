<?php

namespace App\Features\SpaServices\Controllers;

use App\Features\SpaServices\DTOs\SpaServices\CreateSpaServiceData;
use App\Features\SpaServices\DTOs\SpaServices\UpdateSpaServiceData;
use App\Features\SpaServices\Models\SpaService;
use App\Features\SpaServices\Requests\SpaServices\ReorderSpaServicesRequest;
use App\Features\SpaServices\Requests\SpaServices\StoreSpaServiceRequest;
use App\Features\SpaServices\Requests\SpaServices\UpdateSpaServiceRequest;
use App\Features\SpaServices\Resources\SpaServices\SpaServiceResource;
use App\Features\SpaServices\Resources\SpaServices\SpaServiceSummaryResource;
use App\Features\SpaServices\Services\SpaServiceService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

/**
 * Public: the list and one service's details. Admin: add, edit, reorder, delete.
 */
class SpaServiceController
{
    public function __construct(
        private readonly SpaServiceService $spaServiceService,
    ) {}

    public function index(): AnonymousResourceCollection
    {
        return SpaServiceSummaryResource::collection($this->spaServiceService->getSpaServices());
    }

    public function show(SpaService $spaService): SpaServiceResource
    {
        return new SpaServiceResource($this->spaServiceService->getSpaService($spaService));
    }

    public function store(StoreSpaServiceRequest $request): JsonResponse
    {
        $spaService = $this->spaServiceService->createSpaService(CreateSpaServiceData::fromRequest($request));

        return (new SpaServiceResource($spaService))->response()->setStatusCode(201);
    }

    /**
     * PATCH. With an image it is sent as POST with _method=PATCH.
     */
    public function update(UpdateSpaServiceRequest $request, SpaService $spaService): SpaServiceResource
    {
        return new SpaServiceResource($this->spaServiceService->updateSpaService($spaService, UpdateSpaServiceData::fromRequest($request)));
    }

    public function destroy(SpaService $spaService): Response
    {
        $this->spaServiceService->deleteSpaService($spaService);

        return response()->noContent();
    }

    /**
     * Not one of Laravel's resource names: saves a new order for the whole list.
     */
    public function reorder(ReorderSpaServicesRequest $request): AnonymousResourceCollection
    {
        return SpaServiceSummaryResource::collection($this->spaServiceService->reorderSpaServices($request->validated('ids')));
    }
}
