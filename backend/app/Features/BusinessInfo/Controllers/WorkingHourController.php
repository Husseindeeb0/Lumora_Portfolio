<?php

namespace App\Features\BusinessInfo\Controllers;

use App\Features\BusinessInfo\DTOs\WorkingHours\WorkingHourData;
use App\Features\BusinessInfo\Models\WorkingHour;
use App\Features\BusinessInfo\Requests\WorkingHours\StoreWorkingHourRequest;
use App\Features\BusinessInfo\Requests\WorkingHours\UpdateWorkingHourRequest;
use App\Features\BusinessInfo\Resources\WorkingHours\WorkingHourResource;
use App\Features\BusinessInfo\Services\WorkingHourService;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

/**
 * Admin: working hours, one day at a time (as in the live dashboard).
 */
class WorkingHourController extends Controller
{
    public function __construct(
        private readonly WorkingHourService $workingHourService,
    ) {}

    public function index(): AnonymousResourceCollection
    {
        return WorkingHourResource::collection($this->workingHourService->getWorkingHours());
    }

    public function store(StoreWorkingHourRequest $request): JsonResponse
    {
        $workingHour = $this->workingHourService->createWorkingHour(WorkingHourData::fromRequest($request));

        return (new WorkingHourResource($workingHour))->response()->setStatusCode(201);
    }

    public function update(UpdateWorkingHourRequest $request, WorkingHour $workingHour): WorkingHourResource
    {
        $workingHour = $this->workingHourService->updateWorkingHour($workingHour, WorkingHourData::fromRequest($request));

        return new WorkingHourResource($workingHour);
    }

    public function destroy(WorkingHour $workingHour): Response
    {
        $this->workingHourService->deleteWorkingHour($workingHour);

        return response()->noContent();
    }
}
