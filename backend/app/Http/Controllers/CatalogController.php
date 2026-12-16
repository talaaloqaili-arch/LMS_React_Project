<?php

namespace App\Http\Controllers;

use App\Http\Requests\CatalogCoursesRequest;
use App\Http\Resources\CatalogCourseResource;
use App\Http\Resources\CatalogInstructorResource;
use App\Models\Category;
use App\Models\Course;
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
            $courses->whereRelation('category', 'slug', $filters['category']);
        }

        if (isset($filters['level'])) {
            $courses->where('level', $filters['level']);
        }

        match ($filters['price'] ?? null) {
            'free' => $courses->where('price_minor', 0),
            'paid' => $courses->where('price_minor', '>', 0),
            default => null,
        };

        return CatalogCourseResource::collection(
            $courses->paginate((int) ($filters['per_page'] ?? 12))->appends($filters),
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
            ->with(['category:id,name,slug', 'instructor:id,name'])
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
