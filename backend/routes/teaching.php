<?php

use App\Http\Controllers\Api\GradingController;
use App\Http\Controllers\Api\StudentController;
use App\Http\Middleware\EnsureActiveRole;
use Illuminate\Support\Facades\Route;

// Pages of the instructor: Students and Grading
Route::prefix('instructor')->middleware(['auth:sanctum', EnsureActiveRole::class.':instructor'])->group(function () {
    Route::get('students', [StudentController::class, 'index']);
    Route::get('students/{student}', [StudentController::class, 'show'])->whereNumber('student');

    Route::get('grading', [GradingController::class, 'index']);
    Route::post('grading/{attempt}', [GradingController::class, 'save'])->whereNumber('attempt');
});
