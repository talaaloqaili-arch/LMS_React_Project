<?php

use App\Http\Controllers\Api\BoardPostController;
use App\Http\Middleware\EnsureActiveRole;
use Illuminate\Support\Facades\Route;

// Q&A board of a course
Route::prefix('v1')->controller(BoardPostController::class)
    ->middleware(['auth:sanctum', EnsureActiveRole::class.':student,admin'])
    ->group(function (): void {
        Route::get('courses/{course}/board', 'index')->whereNumber('course');
        Route::post('courses/{course}/board', 'store')->whereNumber('course')->middleware('throttle:20,1,board');
    });
