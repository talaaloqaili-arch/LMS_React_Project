<?php

use App\Http\Controllers\Api\BoardPostController;
use App\Http\Controllers\Api\ReviewController;
use App\Http\Middleware\EnsureActiveRole;
use Illuminate\Support\Facades\Route;

// Ratings and reviews
Route::prefix('v1')->controller(ReviewController::class)->group(function (): void {
    Route::get('courses/{course}/reviews', 'course')->whereNumber('course');
    Route::get('instructors/{instructor}/reviews', 'instructor')->whereNumber('instructor');

    Route::middleware(['auth:sanctum', EnsureActiveRole::class.':student'])->group(function (): void {
        Route::put('courses/{course}/review', 'saveCourse')->whereNumber('course');
        Route::put('instructors/{instructor}/review', 'saveInstructor')->whereNumber('instructor');
    });
});

// Q&A board of a course
Route::prefix('v1')->controller(BoardPostController::class)
    ->middleware(['auth:sanctum', EnsureActiveRole::class.':student,instructor'])
    ->group(function (): void {
        Route::get('courses/{course}/board', 'index')->whereNumber('course');
        Route::post('courses/{course}/board', 'store')->whereNumber('course')->middleware('throttle:20,1,board');
    });
