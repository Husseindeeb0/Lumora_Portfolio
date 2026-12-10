<?php

namespace App\Features\SpaServices\Controllers;

use App\Features\SpaServices\DTOs\ServiceBenefits\ServiceBenefitData;
use App\Features\SpaServices\Models\ServiceBenefit;
use App\Features\SpaServices\Models\SpaService;
use App\Features\SpaServices\Requests\ServiceBenefits\ReorderServiceBenefitsRequest;
use App\Features\SpaServices\Requests\ServiceBenefits\StoreServiceBenefitRequest;
use App\Features\SpaServices\Requests\ServiceBenefits\UpdateServiceBenefitRequest;
use App\Features\SpaServices\Resources\ServiceBenefits\ServiceBenefitResource;
use App\Features\SpaServices\Services\ServiceBenefitService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

/**
 * Admin: the benefits of one service. The routes are scoped, so a benefit of another service is a 404.
 */
class ServiceBenefitController
{
    public function __construct(
        private readonly ServiceBenefitService $serviceBenefitService,
    ) {}

    public function index(SpaService $spaService): AnonymousResourceCollection
    {
        return ServiceBenefitResource::collection($this->serviceBenefitService->getBenefits($spaService));
    }

    public function store(StoreServiceBenefitRequest $request, SpaService $spaService): JsonResponse
    {
        $benefit = $this->serviceBenefitService->createBenefit($spaService, ServiceBenefitData::fromRequest($request));

        return (new ServiceBenefitResource($benefit))->response()->setStatusCode(201);
    }

    public function update(UpdateServiceBenefitRequest $request, SpaService $spaService, ServiceBenefit $benefit): ServiceBenefitResource
    {
        return new ServiceBenefitResource($this->serviceBenefitService->updateBenefit($benefit, ServiceBenefitData::fromRequest($request)));
    }

    public function destroy(SpaService $spaService, ServiceBenefit $benefit): Response
    {
        $this->serviceBenefitService->deleteBenefit($benefit);

        return response()->noContent();
    }

    /**
     * Not one of Laravel's resource names: saves a new order for this service's benefits.
     */
    public function reorder(ReorderServiceBenefitsRequest $request, SpaService $spaService): AnonymousResourceCollection
    {
        return ServiceBenefitResource::collection($this->serviceBenefitService->reorderBenefits($spaService, $request->validated('ids')));
    }
}
