<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\AiException;
use App\Http\Controllers\Controller;
use App\Http\Resources\CatalogCourseResource;
use App\Models\Course;
use App\Models\User;
use App\Services\StudyAi;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;

class StudyAiController extends Controller
{
    public function __construct(private StudyAi $ai) {}

    // The chat inside the course player
    public function assistant(Request $request, int $course): JsonResponse
    {
        $course = Course::query()->published()->with('lessons')->findOrFail($course);
        abort_unless($request->user()->enrollments()->where('course_id', $course->id)->exists(), 403, 'Join this course to use the assistant.');

        $data = $request->validate([
            'message' => ['required', 'string', 'max:1000'],
            'history' => ['nullable', 'array', 'max:20'],
            'history.*.role' => ['required', 'in:user,model'],
            'history.*.text' => ['required', 'string', 'max:4000'],
        ]);

        return response()->json(['answer' => $this->ai->answer($course, $data['message'], $data['history'] ?? [])]);
    }

    // "Picked for you" in the My courses page
    public function recommendations(Request $request): JsonResponse
    {
        $user = $request->user();
        $joined = $user->enrollments()->with('course:id,title,category,level')->get();
        $courses = Course::query()->published()->whereNotIn('id', $joined->pluck('course_id'))
            ->with(['catalogCategory:id,name,slug', 'instructor:id,name'])
            ->latest('id')->limit(40)->get()->keyBy('id');

        $picks = collect($this->picks($user, $joined, $courses))
            ->filter(fn ($pick) => is_array($pick) && $courses->has($pick['course_id'] ?? 0)) // only real courses
            ->unique('course_id')->take(3)
            ->map(fn ($pick): array => [
                'reason' => (string) ($pick['reason'] ?? ''),
                'course' => new CatalogCourseResource($courses[$pick['course_id']]),
            ])->values();

        return response()->json(['data' => $picks])->header('Cache-Control', 'private, no-store');
    }

    // The answer is saved, so the AI is not asked every time the page opens
    private function picks(User $user, Collection $joined, Collection $courses): array
    {
        if ($courses->isEmpty()) {
            return [];
        }

        $key = "picks.{$user->id}.{$joined->count()}.{$joined->sum('progress')}.{$courses->count()}";
        $saved = Cache::get($key);

        if (is_array($saved)) {
            return $saved;
        }

        try {
            $learner = ['courses' => $joined->map(fn ($enrollment): array => [
                'title' => $enrollment->course->title,
                'area' => $enrollment->course->category,
                'level' => $enrollment->course->level,
                'progress' => $enrollment->progress,
            ])->all()];
            $picks = $this->ai->pickCourses($learner, $courses);
            Cache::put($key, $picks, now()->addHours(6));
        } catch (AiException) {
            $picks = $this->simplePicks($joined, $courses);
            Cache::put($key, $picks, now()->addMinutes(10));
        }

        return $picks;
    }

    // Without the AI: the same training area first, then the easy courses
    private function simplePicks(Collection $joined, Collection $courses): array
    {
        $areas = $joined->pluck('course.category')->unique();

        return $courses
            ->sortBy(fn (Course $course) => [$areas->contains($course->category) ? 0 : 1, array_search($course->level, Course::LEVELS, true)])
            ->take(3)
            ->map(fn (Course $course): array => [
                'course_id' => $course->id,
                'reason' => $areas->contains($course->category) ? 'More from an area that you already train in.' : 'A good first step in a new area.',
            ])->values()->all();
    }
}
