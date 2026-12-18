<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Review;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

// Ratings for the courses and for the instructors. Everybody reads them, and only learners write them.
class ReviewController extends Controller
{
    public function course(Request $request, int $course): JsonResponse
    {
        $course = Course::query()->published()->findOrFail($course);

        return $this->list($request, 'course_id', $course->id, $this->joined($request, [$course->id]));
    }

    public function instructor(Request $request, int $instructor): JsonResponse
    {
        $instructor = $this->activeInstructor($instructor);

        return $this->list($request, 'instructor_id', $instructor->id, $this->joined($request, $instructor->courses()->pluck('id')->all()));
    }

    public function saveCourse(Request $request, int $course): JsonResponse
    {
        $course = Course::query()->published()->findOrFail($course);
        abort_unless($this->joined($request, [$course->id]), 403, 'Only learners of this course can rate it.');

        return $this->save($request, 'course_id', $course->id);
    }

    public function saveInstructor(Request $request, int $instructor): JsonResponse
    {
        $instructor = $this->activeInstructor($instructor);
        abort_unless($this->joined($request, $instructor->courses()->pluck('id')->all()), 403, 'Only learners of this instructor can rate them.');

        return $this->save($request, 'instructor_id', $instructor->id);
    }

    private function activeInstructor(int $id): User
    {
        return User::where('role', 'instructor')->where('status', 'active')->findOrFail($id);
    }

    // Did this student join one of these courses?
    private function joined(Request $request, array $courseIds): bool
    {
        $user = $request->user('sanctum');

        return $user?->role === 'student'
            && $user->status === 'active'
            && $user->tokenCan('access')
            && $user->enrollments()->whereIn('course_id', $courseIds)->exists();
    }

    // $column is course_id or instructor_id
    private function list(Request $request, string $column, int $id, bool $canReview): JsonResponse
    {
        $reviews = fn (): Builder => Review::query()->where($column, $id);
        $average = $reviews()->avg('rating');
        $mine = $canReview ? $reviews()->where('user_id', $request->user('sanctum')->id)->first(['rating', 'comment']) : null;

        return response()->json(['data' => [
            'average' => $average === null ? null : round((float) $average, 1),
            'count' => $reviews()->count(),
            'can_review' => $canReview,
            'mine' => $mine,
            'reviews' => $reviews()->with('user:id,name')->latest('updated_at')->latest('id')->limit(20)->get()
                ->map(fn (Review $review): array => [
                    'id' => $review->id,
                    'name' => $review->user->name,
                    'rating' => (int) $review->rating,
                    'comment' => $review->comment,
                    'created_at' => $review->updated_at,
                ]),
        ]])->header('Cache-Control', 'private, no-store');
    }

    // One review for each learner. Sending it again changes the old one.
    private function save(Request $request, string $column, int $id): JsonResponse
    {
        $data = $request->validate([
            'rating' => ['required', 'integer', 'between:1,5'],
            'comment' => ['nullable', 'string', 'max:1000'],
        ]);

        $review = Review::updateOrCreate(
            ['user_id' => $request->user()->id, $column => $id],
            ['rating' => $data['rating'], 'comment' => $data['comment'] ?? null],
        );

        return response()->json(['data' => $review->only('rating', 'comment')]);
    }
}
