<?php

use App\Http\Controllers\StudentPaymentController;
use App\Http\Middleware\EnsureActiveRole;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->controller(StudentPaymentController::class)->group(function (): void {
    Route::post('/webhooks/stripe', 'webhook');

    Route::middleware(['auth:sanctum', EnsureActiveRole::class.':student'])->group(function (): void {
        Route::post('/courses/{course}/checkout', 'checkout')->whereNumber('course')->middleware('throttle:10,1');
        Route::get('/payments/{session}', 'status')->where('session', 'cs_test_[A-Za-z0-9]+');
    });
});
