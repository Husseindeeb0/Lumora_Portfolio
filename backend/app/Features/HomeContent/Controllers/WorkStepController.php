<?php

namespace App\Features\HomeContent\Controllers;

use App\Features\HomeContent\DTOs\WorkSteps\UpdateWorkStepData;
use App\Features\HomeContent\Models\WorkStep;
use App\Features\HomeContent\Requests\WorkSteps\UpdateWorkStepRequest;
use App\Features\HomeContent\Resources\WorkSteps\WorkStepResource;
use App\Features\HomeContent\Services\WorkStepService;
use App\Http\Controllers\Controller;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/**
 * Admin: the three predefined work steps (edit only).
 */
class WorkStepController extends Controller
{
    public function __construct(
        private readonly WorkStepService $workStepService,
    ) {}

    public function index(): AnonymousResourceCollection
    {
        return WorkStepResource::collection($this->workStepService->getWorkSteps());
    }

    /**
     * Sent as POST with _method=PUT when a new image is included.
     */
    public function update(UpdateWorkStepRequest $request, WorkStep $workStep): WorkStepResource
    {
        $workStep = $this->workStepService->updateWorkStep($workStep, UpdateWorkStepData::fromRequest($request));

        return new WorkStepResource($workStep);
    }
}
