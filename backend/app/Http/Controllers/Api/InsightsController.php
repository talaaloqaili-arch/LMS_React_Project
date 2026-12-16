<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\LearningInsights;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class InsightsController extends Controller
{
    public function __invoke(Request $request, LearningInsights $insights): JsonResponse
    {
        return response()->json($insights->forUser($request->user()))->header('Cache-Control', 'no-store');
    }
}
