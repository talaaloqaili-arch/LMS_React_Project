<?php

use App\Http\Controllers\CatalogController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->controller(CatalogController::class)->group(function (): void {
    Route::get('/catalog/categories', 'categories');
    Route::get('/courses', 'courses');
    Route::get('/instructors', 'instructors');
    Route::get('/catalog/landing', 'landing');
});
