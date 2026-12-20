<?php

use App\Http\Controllers\CatalogController;
use App\Http\Controllers\StudentCoursesController;
use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\InstructorApprovalController;
use App\Http\Controllers\Api\Admin\ReportsController;
use App\Http\Controllers\Api\Admin\ReviewsController;
use App\Http\Controllers\Api\Admin\SessionController;
use App\Http\Controllers\Api\Admin\UserController;
use App\Http\Controllers\Api\CourseController;
use App\Http\Controllers\Api\InsightsController;
use App\Http\Controllers\Api\LessonController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\QuizController;
use App\Http\Middleware\EnsureActiveRole;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
require __DIR__.'/auth.php';
require __DIR__.'/ai.php';
require __DIR__.'/teaching.php';
require __DIR__.'/payments.php';
require __DIR__.'/student-learning.php';
require __DIR__.'/community.php';

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware(['auth:sanctum', EnsureActiveRole::class.':student,instructor,admin']);

// The account page of every user
Route::middleware(['auth:sanctum', EnsureActiveRole::class.':student,instructor,admin'])->group(function (): void {
    Route::get('/profile', [ProfileController::class, 'show']);
    Route::patch('/profile', [ProfileController::class, 'update']);
});

// Catalog routes
Route::prefix('v1')->controller(CatalogController::class)->group(function (): void {
    Route::get('/catalog/categories', 'categories');
    Route::get('/courses', 'courses');
    Route::get('/instructors', 'instructors');
    Route::get('/instructors/{instructor}', 'instructor')->whereNumber('instructor');
    Route::get('/catalog/landing', 'landing');
});

Route::prefix('v1')->controller(StudentCoursesController::class)->group(function (): void {
    Route::get('/courses/{course}', 'show')->whereNumber('course');

    Route::middleware(['auth:sanctum', EnsureActiveRole::class.':student'])->group(function (): void {
        Route::get('/me/enrollments', 'index');
        Route::post('/courses/{course}/enroll', 'enroll')->whereNumber('course');
    });
});

// Shared insights
Route::get('insights', InsightsController::class)
    ->middleware(['auth:sanctum', EnsureActiveRole::class.':admin,instructor']);

// Instructor course authoring
Route::prefix('instructor')
    ->middleware(['auth:sanctum', EnsureActiveRole::class.':instructor'])
    ->group(function (): void {
        Route::get('courses', [CourseController::class, 'index']);
        Route::post('courses', [CourseController::class, 'store']);
        Route::get('courses/{course}', [CourseController::class, 'show'])->whereNumber('course');
        Route::put('courses/{course}', [CourseController::class, 'update'])->whereNumber('course');
        Route::patch('courses/{course}/publish', [CourseController::class, 'publish'])->whereNumber('course');
        Route::delete('courses/{course}', [CourseController::class, 'destroy'])->whereNumber('course');

        Route::post('courses/{course}/lessons', [LessonController::class, 'store'])->whereNumber('course');
        Route::patch('courses/{course}/lessons/order', [LessonController::class, 'reorder'])->whereNumber('course');
        Route::put('lessons/{lesson}', [LessonController::class, 'update'])->whereNumber('lesson');
        Route::delete('lessons/{lesson}', [LessonController::class, 'destroy'])->whereNumber('lesson');

        Route::post('courses/{course}/quizzes', [QuizController::class, 'store'])->whereNumber('course');
        Route::get('quizzes/{quiz}', [QuizController::class, 'show'])->whereNumber('quiz');
        Route::put('quizzes/{quiz}', [QuizController::class, 'update'])->whereNumber('quiz');
        Route::delete('quizzes/{quiz}', [QuizController::class, 'destroy'])->whereNumber('quiz');
    });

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
        Route::get('reviews', [ReviewsController::class, 'index']);
        Route::delete('reviews/{review}', [ReviewsController::class, 'destroy'])->whereNumber('review');
        Route::get('approvals', [InstructorApprovalController::class, 'index']);
        Route::get('approvals/{user}', [InstructorApprovalController::class, 'show'])->whereNumber('user');
        Route::patch('approvals/{user}', [InstructorApprovalController::class, 'decide'])->whereNumber('user');
    });