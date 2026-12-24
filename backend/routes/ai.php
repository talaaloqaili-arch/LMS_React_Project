<?php

use App\Http\Controllers\Api\TeachingAiController;
use App\Http\Controllers\Api\StudyAiController;
use App\Http\Middleware\EnsureActiveRole;
use Illuminate\Support\Facades\Route;

// AI for the admin. 15 requests a minute for each user, because the free plan is small.
Route::controller(TeachingAiController::class)
    ->middleware(['auth:sanctum', EnsureActiveRole::class.':admin', 'throttle:15,1,ai'])
    ->group(function () {
        Route::post('admin/ai/courses/{course}/questions', 'questions')->whereNumber('course');
        Route::post('admin/ai/attempts/{attempt}/grades', 'grades')->whereNumber('attempt');
        Route::post('insights/explain', 'insights');
    });

// AI for the students
Route::controller(StudyAiController::class)
    ->middleware(['auth:sanctum', EnsureActiveRole::class.':student', 'throttle:15,1,ai'])
    ->prefix('v1')->group(function () {
        Route::post('courses/{course}/assistant', 'assistant')->whereNumber('course');
        Route::get('me/recommendations', 'recommendations');
    });
