<?php

use App\Http\Controllers\CatalogController;
use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\InstructorApprovalController;
use App\Http\Controllers\Api\Admin\ReportsController;
use App\Http\Controllers\Api\Admin\SessionController;
use App\Http\Controllers\Api\Admin\UserController;
use App\Http\Controllers\Api\InsightsController;
use App\Http\Middleware\EnsureActiveRole;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
require __DIR__.'/auth.php';
require __DIR__.'/ai.php';
require __DIR__.'/teaching.php';

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware(['auth:sanctum', EnsureActiveRole::class.':student,instructor,admin']);

// Catalog routes
Route::prefix('v1')->controller(CatalogController::class)->group(function (): void {
    Route::get('/catalog/categories', 'categories');
    Route::get('/courses', 'courses');
    Route::get('/instructors', 'instructors');
    Route::get('/catalog/landing', 'landing');
});

// Shared insights
Route::get('insights', InsightsController::class)
    ->middleware(['auth:sanctum', EnsureActiveRole::class.':admin,instructor']);

// Admin routes
Route::prefix('admin')
    ->middleware(['auth:sanctum', EnsureActiveRole::class.':admin'])
    ->group(function () {
        Route::get('session', SessionController::class);
        Route::get('dashboard', DashboardController::class);
        Route::get('reports', ReportsController::class);
        Route::get('users', [UserController::class, 'index']);
        Route::patch('users/{user}/status', [UserController::class, 'updateStatus'])->whereNumber('user');
        Route::delete('users/{user}', [UserController::class, 'destroy'])->whereNumber('user');
        Route::get('approvals', [InstructorApprovalController::class, 'index']);
        Route::get('approvals/{user}', [InstructorApprovalController::class, 'show'])->whereNumber('user');
        Route::patch('approvals/{user}', [InstructorApprovalController::class, 'decide'])->whereNumber('user');
    });