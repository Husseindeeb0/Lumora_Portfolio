<?php

namespace App\Features\BusinessInfo\Controllers;

use App\Features\BusinessInfo\DTOs\Phones\PhoneData;
use App\Features\BusinessInfo\Models\Phone;
use App\Features\BusinessInfo\Requests\Phones\ReorderPhonesRequest;
use App\Features\BusinessInfo\Requests\Phones\StorePhoneRequest;
use App\Features\BusinessInfo\Requests\Phones\UpdatePhoneRequest;
use App\Features\BusinessInfo\Resources\Phones\PhoneResource;
use App\Features\BusinessInfo\Services\PhoneService;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

/**
 * Admin: phone numbers.
 */
class PhoneController extends Controller
{
    public function __construct(
        private readonly PhoneService $phoneService,
    ) {}

    public function index(): AnonymousResourceCollection
    {
        return PhoneResource::collection($this->phoneService->getPhones());
    }

    public function store(StorePhoneRequest $request): JsonResponse
    {
        $phone = $this->phoneService->createPhone(PhoneData::fromRequest($request));

        return (new PhoneResource($phone))->response()->setStatusCode(201);
    }

    public function update(UpdatePhoneRequest $request, Phone $phone): PhoneResource
    {
        return new PhoneResource($this->phoneService->updatePhone($phone, PhoneData::fromRequest($request)));
    }

    public function destroy(Phone $phone): Response
    {
        $this->phoneService->deletePhone($phone);

        return response()->noContent();
    }

    /**
     * Not one of Laravel's resource names: saves a new order for the whole list.
     */
    public function reorder(ReorderPhonesRequest $request): AnonymousResourceCollection
    {
        return PhoneResource::collection($this->phoneService->reorderPhones($request->validated('ids')));
    }
}
