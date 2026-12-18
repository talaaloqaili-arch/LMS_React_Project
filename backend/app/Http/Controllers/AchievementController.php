<?php

namespace App\Http\Controllers;

use App\Services\AchievementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AchievementController extends Controller
{
    public function __invoke(Request $request, AchievementService $achievements): JsonResponse
    {
        return response()->json(['data' => $achievements->overview($request->user())])
            ->header('Cache-Control', 'private, no-store');
    }
}
