<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Review;
use App\Support\PageSize;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

// The reviews appear on the website directly. The admin reads them here and deletes the bad ones.
class ReviewsController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'about' => ['nullable', 'in:course,instructor'],
            'page' => ['sometimes', 'required', 'integer', 'min:1'],
        ]);

        // A review has a course_id or an instructor_id
        $query = Review::query()
            ->when($filters['about'] ?? null, fn ($query, string $about) => $query->whereNotNull("{$about}_id"));

        $total = $query->count();
        $pageSize = PageSize::for($total);
        $lastPage = max(1, (int) ceil($total / $pageSize));
        $page = min((int) ($filters['page'] ?? 1), $lastPage);

        $reviews = $query->with(['user:id,name', 'course:id,title', 'instructor:id,name'])
            ->latest('updated_at')->latest('id')->forPage($page, $pageSize)->get();

        return response()->json([
            'reviews' => $reviews->map(fn (Review $review): array => [
                'id' => $review->id,
                'student' => $review->user->name,
                'about' => $review->course_id ? 'course' : 'instructor',
                'title' => $review->course?->title ?? $review->instructor?->name,
                'rating' => (int) $review->rating,
                'comment' => $review->comment,
                'created_at' => $review->updated_at,
            ]),
            'page' => $page,
            'last_page' => $lastPage,
        ])->header('Cache-Control', 'no-store');
    }

    public function destroy(Review $review): Response
    {
        $review->delete();

        return response()->noContent();
    }
}
