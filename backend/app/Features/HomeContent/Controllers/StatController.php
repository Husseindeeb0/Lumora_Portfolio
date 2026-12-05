<?php

namespace App\Features\HomeContent\Controllers;

use App\Features\HomeContent\DTOs\Stats\UpdateStatsData;
use App\Features\HomeContent\Requests\Stats\UpdateStatsRequest;
use App\Features\HomeContent\Resources\Stats\StatResource;
use App\Features\HomeContent\Services\StatService;
use App\Http\Controllers\Controller;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/**
 * Admin: the four predefined stats.
 */
class StatController extends Controller
{
    public function __construct(
        private readonly StatService $statService,
    ) {}

    public function index(): AnonymousResourceCollection
    {
        return StatResource::collection($this->statService->getStats());
    }

    /**
     * All four values at once, as in the live dashboard's "Edit Stats" form.
     */
    public function update(UpdateStatsRequest $request): AnonymousResourceCollection
    {
        return StatResource::collection($this->statService->updateStats(UpdateStatsData::fromRequest($request)));
    }
}
