<?php

use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\EmailVerificationNotificationController;
use App\Http\Controllers\Auth\NewPasswordController;
use App\Http\Controllers\Auth\PasswordResetLinkController;
use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\Auth\VerifyEmailController;
use App\Http\Middleware\RefreshTokenCookie;
use Illuminate\Support\Facades\Route;

Route::post('/register', [RegisteredUserController::class, 'store'])
    ->middleware('throttle:10,1')
    ->name('register');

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

Route::get('/verify-email/{id}/{hash}', VerifyEmailController::class)
    ->middleware(['signed', 'throttle:6,1'])
    ->name('verification.verify');

Route::post('/email/verification-notification', [EmailVerificationNotificationController::class, 'store'])
    ->middleware(['auth:sanctum', 'abilities:access', 'throttle:6,1'])
    ->name('verification.send');

Route::post('/logout', [AuthenticatedSessionController::class, 'destroy'])
    ->middleware([RefreshTokenCookie::class, 'auth:sanctum', 'abilities:access'])
    ->name('logout');

Route::post('/refresh', [AuthenticatedSessionController::class, 'refresh'])
        ->middleware([RefreshTokenCookie::class, 'auth:sanctum', 'throttle:20,1']);

// "password" gives this route its own counter. Without it, every page refresh counts as a try.
Route::put('/password', [NewPasswordController::class, 'update'])
    ->middleware(['auth:sanctum', 'abilities:access', 'throttle:6,1,password']);
