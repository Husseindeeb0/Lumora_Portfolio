<?php

namespace App\Features\Testimonials\Controllers;

use App\Features\Testimonials\DTOs\CreateTestimonialData;
use App\Features\Testimonials\Enums\TestimonialStatus;
use App\Features\Testimonials\Models\Testimonial;
use App\Features\Testimonials\Requests\IndexTestimonialRequest;
use App\Features\Testimonials\Requests\StoreTestimonialRequest;
use App\Features\Testimonials\Requests\UpdateTestimonialRequest;
use App\Features\Testimonials\Resources\TestimonialResource;
use App\Features\Testimonials\Services\TestimonialService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

/**
 * Public: send a testimonial (store). Admin: list, show, approve or reject, delete.
 */
class TestimonialController
{
    public function __construct(
        private readonly TestimonialService $testimonialService,
    ) {}

    /**
     * Paginated: { data, links, meta: { current_page, last_page, per_page, total, ... } }.
     */
    public function index(IndexTestimonialRequest $request): AnonymousResourceCollection
    {
        return TestimonialResource::collection($this->testimonialService->getTestimonials($request->statusFilter()));
    }

    /**
     * Bots that filled the honeypot get the same answer, but nothing is saved or uploaded.
     * The saved testimonial is never echoed back.
     */
    public function store(StoreTestimonialRequest $request): JsonResponse
    {
        if (! $request->isFromBot()) {
            $this->testimonialService->createTestimonial(CreateTestimonialData::fromRequest($request));
        }

        return response()->json(['message' => 'Thank you for your feedback!'], 201);
    }

    public function show(Testimonial $testimonial): TestimonialResource
    {
        return new TestimonialResource($testimonial);
    }

    /**
     * PATCH: change the status.
     */
    public function update(UpdateTestimonialRequest $request, Testimonial $testimonial): TestimonialResource
    {
        $status = TestimonialStatus::from($request->validated('status'));

        return new TestimonialResource($this->testimonialService->updateTestimonial($testimonial, $status));
    }

    public function destroy(Testimonial $testimonial): Response
    {
        $this->testimonialService->deleteTestimonial($testimonial);

        return response()->noContent();
    }
}
