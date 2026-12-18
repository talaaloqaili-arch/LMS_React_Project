<?php

use App\Http\Controllers\AchievementController;
use App\Http\Controllers\StudentLearningController;
use App\Http\Controllers\StudentProgressController;
use App\Http\Controllers\StudentQuizController;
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

Route::prefix('v1')->middleware(['auth:sanctum', EnsureActiveRole::class.':student'])
    ->controller(StudentQuizController::class)->group(function (): void {
        Route::get('courses/{course}/quizzes', 'index')->whereNumber('course');
        Route::get('quizzes/{quiz}', 'show')->whereNumber('quiz');
        Route::post('quizzes/{quiz}/submit', 'submit')->whereNumber('quiz');
        Route::get('quizzes/{quiz}/attempts', 'history')->whereNumber('quiz');
        Route::get('attempts/{attempt}', 'result')->whereNumber('attempt');
    });

Route::prefix('v1/student')->middleware(['auth:sanctum', EnsureActiveRole::class.':student'])->group(function (): void {
    Route::get('progress', StudentProgressController::class);
    Route::get('achievements', AchievementController::class);
});
