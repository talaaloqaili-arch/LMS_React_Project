<?php

namespace App\Http\Controllers;

use App\Http\Resources\CatalogCourseResource;
use App\Models\Course;
use App\Models\Lesson;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class StudentCoursesController extends Controller
{
    public function show(Request $request, int $course): JsonResponse
    {
        $course = Course::query()->published()
            ->with([
                'catalogCategory:id,name,slug',
                'instructor:id,name,headline',
                'lessons:id,course_id,title,type,minutes,position',
            ])
            ->findOrFail($course);

        $student = $request->user('sanctum');
        $canEnroll = $student?->role === 'student'
            && $student->status === 'active'
            && $student->tokenCan('access');
        $enrolled = $canEnroll
            && $student->enrollments()->where('course_id', $course->id)->exists();

        return response()->json(['data' => [
            'course' => new CatalogCourseResource($course),
            'summary' => $course->summary,
            'instructor_headline' => $course->instructor->headline,
            'minutes' => (int) $course->lessons->sum('minutes'),
            'lessons' => $course->lessons->map(fn (Lesson $lesson): array => [
                'id' => $lesson->id,
                'title' => $lesson->title,
                'type' => $lesson->type,
                'minutes' => (int) $lesson->minutes,
            ]),
            'is_enrolled' => $enrolled,
            'is_signed_in' => $student !== null,
            'can_enroll' => $canEnroll,
        ]])->header('Cache-Control', 'private, no-store');
    }

    public function index(Request $request): JsonResponse
    {
        $enrollments = $request->user()->enrollments()
            ->whereHas('course', fn (Builder $query) => $query->published())
            ->with(['course.catalogCategory:id,name,slug', 'course.instructor:id,name'])
            ->latest('id')
            ->get();

        return response()->json(['data' => $enrollments->map(fn ($enrollment): array => [
            'id' => $enrollment->id,
            'progress' => (int) $enrollment->progress,
            'course' => new CatalogCourseResource($enrollment->course),
        ])])->header('Cache-Control', 'private, no-store');
    }

    public function enroll(Request $request, int $course): JsonResponse
    {
        $student = $request->user();

        $enrollment = DB::transaction(function () use ($student, $course) {
            $publishedCourse = Course::query()->published()->lockForUpdate()->findOrFail($course);
            $existing = $student->enrollments()->where('course_id', $publishedCourse->id)->first();

            if ($existing) {
                return $existing;
            }

            abort_if($publishedCourse->price > 0, 422, 'This course requires payment.');

            return $student->enrollments()->firstOrCreate(['course_id' => $publishedCourse->id]);
        });

        return response()->json(
            ['data' => ['id' => $enrollment->id, 'course_id' => $enrollment->course_id]],
            $enrollment->wasRecentlyCreated ? 201 : 200,
        );
    }
}
