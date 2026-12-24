<?php

namespace App\Http\Controllers;

use App\Http\Requests\CatalogCoursesRequest;
use App\Http\Resources\CatalogCourseResource;
use App\Models\Category;
use App\Models\Course;
use App\Support\PageSize;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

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

        return CatalogCourseResource::collection(
            $courses->paginate((int) ($filters['per_page'] ?? PageSize::for($courses->count())))->appends($filters),
        );
    }

    public function landing(): JsonResponse
    {
        $featured = $this->publicCourses()->where('is_featured', true)->limit(6)->get();

        return response()->json([
            'data' => ['featured_courses' => CatalogCourseResource::collection($featured)],
        ]);
    }

    private function publicCourses(): Builder
    {
        return Course::query()->published()
            ->with('catalogCategory:id,name,slug')
            ->orderByDesc('id');
    }
}
