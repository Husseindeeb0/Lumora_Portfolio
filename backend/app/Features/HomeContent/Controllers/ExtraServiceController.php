<?php

namespace App\Features\HomeContent\Controllers;

use App\Features\HomeContent\Models\ExtraService;
use App\Features\HomeContent\Requests\ExtraServices\StoreExtraServiceRequest;
use App\Features\HomeContent\Requests\ExtraServices\UpdateExtraServiceRequest;
use App\Features\HomeContent\Resources\ExtraServices\ExtraServiceResource;
use App\Features\HomeContent\Services\ExtraServiceService;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

/**
 * Admin: extra services.
 */
class ExtraServiceController extends Controller
{
    public function __construct(
        private readonly ExtraServiceService $extraServiceService,
    ) {}

    public function index(): AnonymousResourceCollection
    {
        return ExtraServiceResource::collection($this->extraServiceService->getExtraServices());
    }

    public function store(StoreExtraServiceRequest $request): JsonResponse
    {
        $extraService = $this->extraServiceService->createExtraService($request->validated('name'));

        return (new ExtraServiceResource($extraService))->response()->setStatusCode(201);
    }

    public function update(UpdateExtraServiceRequest $request, ExtraService $extraService): ExtraServiceResource
    {
        $extraService = $this->extraServiceService->updateExtraService($extraService, $request->validated('name'));

        return new ExtraServiceResource($extraService);
    }

    public function destroy(ExtraService $extraService): Response
    {
        $this->extraServiceService->deleteExtraService($extraService);

        return response()->noContent();
    }
}
