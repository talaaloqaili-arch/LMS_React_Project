<?php

use App\Http\Controllers\Api\InstructorAiController;
use App\Http\Controllers\Api\StudyAiController;
use App\Http\Middleware\EnsureActiveRole;
use Illuminate\Support\Facades\Route;

// AI for the instructors. 15 requests a minute for each user, because the free plan is small.
Route::controller(InstructorAiController::class)->middleware(['auth:sanctum', 'throttle:15,1,ai'])->group(function () {
    Route::middleware(EnsureActiveRole::class.':instructor')->prefix('instructor/ai')->group(function () {
        Route::post('courses/{course}/questions', 'questions')->whereNumber('course');
        Route::post('attempts/{attempt}/grades', 'grades')->whereNumber('attempt');
    });

    // The admin has an insights page too
    Route::post('insights/explain', 'insights')->middleware(EnsureActiveRole::class.':instructor,admin');
});

// AI for the students
Route::controller(StudyAiController::class)
    ->middleware(['auth:sanctum', EnsureActiveRole::class.':student', 'throttle:15,1,ai'])
    ->prefix('v1')->group(function () {
        Route::post('courses/{course}/assistant', 'assistant')->whereNumber('course');
        Route::get('me/recommendations', 'recommendations');
    });
