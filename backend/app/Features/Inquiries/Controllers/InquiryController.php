<?php

namespace App\Features\Inquiries\Controllers;

use App\Features\Inquiries\DTOs\Inquiries\CreateInquiryData;
use App\Features\Inquiries\Models\Inquiry;
use App\Features\Inquiries\Requests\Inquiries\IndexInquiryRequest;
use App\Features\Inquiries\Requests\Inquiries\StoreInquiryRequest;
use App\Features\Inquiries\Requests\Inquiries\UpdateInquiryRequest;
use App\Features\Inquiries\Resources\Inquiries\InquiryResource;
use App\Features\Inquiries\Services\InquiryService;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

/**
 * Public: send a message (store). Admin: list, read, mark read/unread, delete.
 */
class InquiryController extends Controller
{
    public function __construct(
        private readonly InquiryService $inquiryService,
    ) {}

    /**
     * Paginated: { data, links, meta: { current_page, last_page, per_page, total, ... } }.
     */
    public function index(IndexInquiryRequest $request): AnonymousResourceCollection
    {
        return InquiryResource::collection($this->inquiryService->getInquiries($request->isReadFilter()));
    }

    /**
     * Bots that filled the honeypot get the same answer as real visitors, but nothing is saved.
     * The message is the same either way and the saved inquiry is never echoed back.
     */
    public function store(StoreInquiryRequest $request): JsonResponse
    {
        if (! $request->isFromBot()) {
            $this->inquiryService->createInquiry(CreateInquiryData::fromRequest($request));
        }

        return response()->json(['message' => 'Thank you! We will contact you soon.'], 201);
    }

    public function show(Inquiry $inquiry): InquiryResource
    {
        return new InquiryResource($this->inquiryService->getInquiry($inquiry));
    }

    /**
     * PATCH: mark as read or unread.
     */
    public function update(UpdateInquiryRequest $request, Inquiry $inquiry): InquiryResource
    {
        return new InquiryResource($this->inquiryService->updateInquiry($inquiry, $request->boolean('is_read')));
    }

    public function destroy(Inquiry $inquiry): Response
    {
        $this->inquiryService->deleteInquiry($inquiry);

        return response()->noContent();
    }
}
