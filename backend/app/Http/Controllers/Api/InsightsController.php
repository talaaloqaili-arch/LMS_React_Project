<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\LearningInsights;
use Illuminate\Http\JsonResponse;

class InsightsController extends Controller
{
    public function __invoke(LearningInsights $insights): JsonResponse
    {
        return response()->json($insights->all())->header('Cache-Control', 'no-store');
    }
}
