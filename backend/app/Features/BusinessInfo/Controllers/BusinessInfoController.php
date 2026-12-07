<?php

namespace App\Features\BusinessInfo\Controllers;

use App\Features\BusinessInfo\Services\BusinessInfoService;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

/**
 * Public: all business info (phones, emails, locations, social links, working hours) in one request.
 */
class BusinessInfoController extends Controller
{
    public function __construct(
        private readonly BusinessInfoService $businessInfoService,
    ) {}

    public function show(): JsonResponse
    {
        return response()->json($this->businessInfoService->getBusinessInfo());
    }
}
