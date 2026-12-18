<?php

use App\Http\Controllers\StudentLearningController;
use App\Http\Middleware\EnsureActiveRole;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->controller(StudentLearningController::class)->group(function (): void {
    Route::get('/courses/{course}/lessons/{lesson}/video', 'video')
        ->whereNumber(['course', 'lesson'])
        ->middleware('signed:relative')
        ->name('student.lesson-video');

    Route::middleware(['auth:sanctum', EnsureActiveRole::class.':student'])->group(function (): void {
        Route::get('/courses/{course}/player', 'show')->whereNumber('course');
        Route::get('/courses/{course}/lessons/{lesson}', 'lesson')->whereNumber(['course', 'lesson']);
        Route::put('/courses/{course}/lessons/{lesson}/progress', 'complete')->whereNumber(['course', 'lesson']);
    });
});
