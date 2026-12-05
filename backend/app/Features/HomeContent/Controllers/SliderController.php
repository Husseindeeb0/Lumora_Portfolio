<?php

namespace App\Features\HomeContent\Controllers;

use App\Features\HomeContent\DTOs\Sliders\CreateSliderData;
use App\Features\HomeContent\Enums\SliderType;
use App\Features\HomeContent\Models\Slider;
use App\Features\HomeContent\Requests\Sliders\IndexSliderRequest;
use App\Features\HomeContent\Requests\Sliders\StoreSliderRequest;
use App\Features\HomeContent\Requests\Sliders\UpdateSliderRequest;
use App\Features\HomeContent\Resources\Sliders\SliderResource;
use App\Features\HomeContent\Services\SliderService;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

/**
 * Admin: desktop and mobile sliders.
 */
class SliderController extends Controller
{
    public function __construct(
        private readonly SliderService $sliderService,
    ) {}

    public function index(IndexSliderRequest $request): AnonymousResourceCollection
    {
        $type = SliderType::tryFrom((string) $request->validated('type'));

        return SliderResource::collection($this->sliderService->getSliders($type));
    }

    public function store(StoreSliderRequest $request): JsonResponse
    {
        $slider = $this->sliderService->createSlider(CreateSliderData::fromRequest($request));

        return (new SliderResource($slider))->response()->setStatusCode(201);
    }

    /**
     * Sent as POST with _method=PUT, because PHP reads uploaded files only on POST.
     */
    public function update(UpdateSliderRequest $request, Slider $slider): SliderResource
    {
        $slider = $this->sliderService->updateSlider($slider, $request->file('image'));

        return new SliderResource($slider);
    }

    public function destroy(Slider $slider): Response
    {
        $this->sliderService->deleteSlider($slider);

        return response()->noContent();
    }
}
