<?php

use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\NewPasswordController;
use App\Http\Controllers\Auth\PasswordResetLinkController;
use App\Http\Middleware\RefreshTokenCookie;
use Illuminate\Support\Facades\Route;

// There is no sign up page. The admin adds the accounts of the employees.
Route::post('/login', [AuthenticatedSessionController::class, 'store'])
    ->middleware([RefreshTokenCookie::class, 'throttle:10,1'])
    ->name('login');

// Admins have their own login page
Route::post('/admin/login', [AuthenticatedSessionController::class, 'store'])
    ->middleware([RefreshTokenCookie::class, 'throttle:10,1'])
    ->name('admin.login');

Route::post('/forgot-password', [PasswordResetLinkController::class, 'store'])
    ->middleware('throttle:10,1')
    ->name('password.email');

Route::post('/reset-password', [NewPasswordController::class, 'store'])
    ->middleware('throttle:10,1')
    ->name('password.store');

Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])
    ->middleware([RefreshTokenCookie::class, 'auth:sanctum', 'abilities:access'])
    ->name('logout');

Route::post('/refresh', [AuthenticatedSessionController::class, 'refresh'])
        ->middleware([RefreshTokenCookie::class, 'auth:sanctum', 'throttle:20,1']);

// "password" gives this route its own counter. Without it, every page refresh counts as a try.
Route::put('/password', [NewPasswordController::class, 'update'])
    ->middleware(['auth:sanctum', 'abilities:access', 'throttle:6,1,password']);
