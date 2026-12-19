<?php

namespace App\Http\Controllers;

use App\Http\Requests\CatalogCoursesRequest;
use App\Http\Resources\CatalogCourseResource;
use App\Http\Resources\CatalogInstructorResource;
use App\Models\Category;
use App\Models\Course;
use App\Models\User;
use App\Support\PageSize;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Validator;

class CatalogController extends Controller
{
    public function categories(): JsonResponse
    {
        $categories = Category::query()->orderBy('name')->orderBy('id')->get(['id', 'name', 'slug']);

        return response()->json(['data' => $categories]);
    }

    public function courses(CatalogCoursesRequest $request): AnonymousResourceCollection
    {
        $filters = $request->validated();
        $courses = $this->publicCourses();

        if (isset($filters['category'])) {
            $courses->where('category', $filters['category']);
        }

        if (isset($filters['level'])) {
            $courses->where('level', $filters['level']);
        }

        match ($filters['price'] ?? null) {
            'free' => $courses->where('price', 0),
            'paid' => $courses->where('price', '>', 0),
            default => null,
        };

        return CatalogCourseResource::collection(
            $courses->paginate((int) ($filters['per_page'] ?? PageSize::for($courses->count())))->appends($filters),
        );
    }

    public function instructors(Request $request): AnonymousResourceCollection
    {
        $pagination = Validator::make($request->query(), [
            'page' => ['sometimes', 'required', 'integer', 'min:1'],
            'per_page' => ['sometimes', 'required', 'integer', 'between:1,50'],
        ])->validate();

        return CatalogInstructorResource::collection(
            $this->publicInstructors()->paginate((int) ($pagination['per_page'] ?? 12))->appends($pagination),
        );
    }

    public function instructor(int $instructor): JsonResponse
    {
        $profile = User::query()
            ->whereKey($instructor)
            ->where('role', 'instructor')
            ->where('status', 'active')
            ->withCount('instructorReviews')
            ->withAvg('instructorReviews', 'rating')
            ->firstOrFail();

        $courses = $profile->courses()
            ->published()
            ->with(['catalogCategory:id,name,slug', 'instructor:id,name'])
            ->withCount('enrollments')
            ->orderByDesc('id')
            ->get();

        $reviews = $profile->instructorReviews()
            ->with('user:id,name')
            ->latest('id')
            ->limit(5)
            ->get(['id', 'user_id', 'instructor_id', 'rating', 'comment', 'created_at'])
            ->map(fn ($review): array => [
                'id' => $review->id,
                'name' => $review->user->name,
                'rating' => (int) $review->rating,
                'comment' => $review->comment,
                'created_at' => $review->created_at,
            ]);

        return response()->json([
            'data' => [
                'instructor' => [
                    'id' => $profile->id,
                    'name' => $profile->name,
                    'headline' => $profile->headline,
                    'bio' => $profile->bio,
                    'courses_count' => $courses->count(),
                    'students_count' => (int) $courses->sum('enrollments_count'),
                    'rating' => $profile->instructor_reviews_avg_rating === null
                        ? null
                        : round((float) $profile->instructor_reviews_avg_rating, 1),
                    'reviews_count' => (int) $profile->instructor_reviews_count,
                ],
                'courses' => CatalogCourseResource::collection($courses),
                'reviews' => $reviews,
            ],
        ]);
    }

    public function landing(): JsonResponse
    {
        $featured = $this->publicCourses()->where('is_featured', true)->limit(6)->get();
        $instructors = $this->publicInstructors()->limit(4)->get();

        return response()->json([
            'data' => [
                'featured_courses' => CatalogCourseResource::collection($featured),
                'top_instructors' => CatalogInstructorResource::collection($instructors),
            ],
        ]);
    }

    private function publicCourses(): Builder
    {
        return Course::query()->published()
            ->with(['catalogCategory:id,name,slug', 'instructor:id,name'])
            ->orderByDesc('id');
    }

    private function publicInstructors(): Builder
    {
        return Course::query()->published()
            ->select('instructor_id')
            ->selectRaw('count(*) as published_courses_count')
            ->groupBy('instructor_id')
            ->with('instructor:id,name')
            ->orderByDesc('published_courses_count')
            ->orderBy('instructor_id');
    }
}
