<?php

use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\SessionController;
use App\Http\Middleware\EnsureActiveRole;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Laravel\Sanctum\Http\Middleware\CheckAbilities;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware(['auth:sanctum', CheckAbilities::class.':access']);

Route::prefix('admin')
    ->middleware(['auth:sanctum', EnsureActiveRole::class.':admin'])
    ->group(function () {
        Route::get('session', SessionController::class);
        Route::get('dashboard', DashboardController::class);
    });
