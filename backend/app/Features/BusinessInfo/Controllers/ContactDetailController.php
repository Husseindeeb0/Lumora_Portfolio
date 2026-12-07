<?php

namespace App\Features\BusinessInfo\Controllers;

use App\Features\BusinessInfo\DTOs\ContactDetails\ContactDetailData;
use App\Features\BusinessInfo\Models\ContactDetail;
use App\Features\BusinessInfo\Requests\ContactDetails\ReorderContactDetailsRequest;
use App\Features\BusinessInfo\Requests\ContactDetails\StoreContactDetailRequest;
use App\Features\BusinessInfo\Requests\ContactDetails\UpdateContactDetailRequest;
use App\Features\BusinessInfo\Resources\ContactDetails\ContactDetailResource;
use App\Features\BusinessInfo\Services\ContactDetailService;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

/**
 * Admin: emails and locations.
 */
class ContactDetailController extends Controller
{
    public function __construct(
        private readonly ContactDetailService $contactDetailService,
    ) {}

    public function index(): AnonymousResourceCollection
    {
        return ContactDetailResource::collection($this->contactDetailService->getContactDetails());
    }

    public function store(StoreContactDetailRequest $request): JsonResponse
    {
        $contactDetail = $this->contactDetailService->createContactDetail(ContactDetailData::fromRequest($request));

        return (new ContactDetailResource($contactDetail))->response()->setStatusCode(201);
    }

    public function update(UpdateContactDetailRequest $request, ContactDetail $contactDetail): ContactDetailResource
    {
        $contactDetail = $this->contactDetailService->updateContactDetail($contactDetail, ContactDetailData::fromRequest($request));

        return new ContactDetailResource($contactDetail);
    }

    public function destroy(ContactDetail $contactDetail): Response
    {
        $this->contactDetailService->deleteContactDetail($contactDetail);

        return response()->noContent();
    }

    /**
     * Not one of Laravel's resource names: saves a new order for the whole list.
     */
    public function reorder(ReorderContactDetailsRequest $request): AnonymousResourceCollection
    {
        return ContactDetailResource::collection($this->contactDetailService->reorderContactDetails($request->validated('ids')));
    }
}
