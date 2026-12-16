<?php

namespace App\Http\Controllers;

use App\Http\Requests\CatalogCoursesRequest;
use App\Http\Resources\CatalogCourseResource;
use App\Models\Category;
use App\Models\Course;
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

    private function publicCourses(): Builder
    {
        return Course::query()->published()
            ->with(['category:id,name,slug', 'instructor:id,name'])
            ->orderByDesc('id');
    }
}
