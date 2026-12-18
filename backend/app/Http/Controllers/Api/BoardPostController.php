<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BoardPost;
use App\Models\Course;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

// The Q&A board of a course: questions, and the answers under them
class BoardPostController extends Controller
{
    public function index(Request $request, int $course): JsonResponse
    {
        $course = $this->openCourse($request, $course);

        $questions = $course->boardPosts()->whereNull('parent_id')
            ->with(['user:id,name', 'replies' => fn ($query) => $query->oldest('id'), 'replies.user:id,name'])
            ->latest('id')->limit(50)->get()
            ->map(fn (BoardPost $post): array => [
                ...$this->postData($post, $course),
                'replies' => $post->replies->map(fn (BoardPost $reply): array => $this->postData($reply, $course)),
            ]);

        return response()->json(['data' => $questions])->header('Cache-Control', 'private, no-store');
    }

    public function store(Request $request, int $course): JsonResponse
    {
        $course = $this->openCourse($request, $course);

        $data = $request->validate([
            'body' => ['required', 'string', 'max:1500'],
            'parent_id' => ['nullable', 'integer'],
        ]);

        // An answer belongs to a question of the same course
        $question = isset($data['parent_id'])
            ? $course->boardPosts()->whereNull('parent_id')->findOrFail($data['parent_id'])
            : null;

        $post = $course->boardPosts()->create([
            'user_id' => $request->user()->id,
            'parent_id' => $question?->id,
            'body' => $data['body'],
        ]);

        return response()->json(['data' => $this->postData($post->load('user:id,name'), $course)], 201);
    }

    // The board is for the learners of the course and its instructor
    private function openCourse(Request $request, int $id): Course
    {
        $user = $request->user();

        if ($user->role === 'instructor') {
            return $user->courses()->findOrFail($id);
        }

        $course = Course::query()->published()->findOrFail($id);
        abort_unless($user->enrollments()->where('course_id', $id)->exists(), 403, 'Join this course to open its board.');

        return $course;
    }

    private function postData(BoardPost $post, Course $course): array
    {
        return [
            'id' => $post->id,
            'name' => $post->user->name,
            'is_instructor' => $post->user_id === $course->instructor_id,
            'body' => $post->body,
            'created_at' => $post->created_at,
        ];
    }
}
