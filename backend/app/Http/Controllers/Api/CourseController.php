<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Course;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class CourseController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $courses = $request->user()->courses()
            ->withCount(['lessons', 'students'])
            ->latest('id')
            ->get()
            ->map(fn (Course $course): array => $this->courseData($course));

        return response()->json($courses)->header('Cache-Control', 'no-store');
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate($this->courseRules());
        $image = $data['image'] ?? null;
        unset($data['image']);

        $course = DB::transaction(function () use ($request, $data, $image): Course {
            $course = $request->user()->courses()->create($data);

            if ($image !== null) {
                $path = $image->storePublicly('courses', 'public');
                if ($path === false) {
                    abort(500, 'The cover image could not be stored.');
                }

                $course->update(['thumbnail' => $path]);
            }

            return $course;
        });

        return response()->json(['course' => $this->courseData($course)], 201);
    }

    public function show(Request $request, int $course): JsonResponse
    {
        return $this->detailResponse($this->ownedCourse($request, $course));
    }

    public function update(Request $request, int $course): JsonResponse
    {
        $data = $request->validate($this->courseRules(partial: true));
        $image = $data['image'] ?? null;
        unset($data['image']);

        $ownedCourse = $this->ownedCourse($request, $course);
        $previousThumbnail = $ownedCourse->thumbnail;

        DB::transaction(function () use ($ownedCourse, $data, $image): void {
            $ownedCourse->fill($data);

            if ($image !== null) {
                $path = $image->storePublicly('courses', 'public');
                if ($path === false) {
                    abort(500, 'The cover image could not be stored.');
                }

                $ownedCourse->thumbnail = $path;
            }

            $ownedCourse->save();
        });

        if ($image !== null && $previousThumbnail !== null) {
            $deleted = Storage::disk('public')->delete($previousThumbnail);
            if (! $deleted) {
                Log::warning('Could not remove the replaced course cover image.', ['course_id' => $course]);
            }
        }

        return response()->json(['course' => $this->courseData($this->ownedCourse($request, $course))]);
    }

    public function publish(Request $request, int $course): JsonResponse
    {
        $data = $request->validate(['is_published' => ['required', 'boolean']]);
        $ownedCourse = $this->ownedCourse($request, $course);
        $ownedCourse->update(['is_published' => $data['is_published']]);

        return $this->detailResponse($this->ownedCourse($request, $course));
    }

    public function destroy(Request $request, int $course): JsonResponse
    {
        $ownedCourse = $this->ownedCourse($request, $course);
        $mediaPaths = array_filter([
            $ownedCourse->thumbnail,
            ...$ownedCourse->lessons()->pluck('video_url')->all(),
        ], fn (?string $path): bool => $path !== null && ! str_starts_with($path, 'http'));
        $ownedCourse->delete();

        if ($mediaPaths !== [] && ! Storage::disk('public')->delete($mediaPaths)) {
            Log::warning('Could not remove all files for a deleted course.', ['course_id' => $course]);
        }

        return response()->json(['message' => 'Course deleted.']);
    }

    private function courseRules(bool $partial = false): array
    {
        $required = $partial ? 'sometimes' : 'required';

        return [
            'title' => [$required, 'string', 'max:120'],
            'summary' => [$required, 'string', 'max:200'],
            'description' => [$required, 'string', 'max:5000'],
            'category' => [$required, 'string', 'max:100'],
            'level' => [$required, 'in:'.implode(',', Course::LEVELS)],
            'price' => [$required, 'numeric', 'between:0,9999'],
            'image' => ['sometimes', 'nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ];
    }

    private function ownedCourse(Request $request, int $course): Course
    {
        return $request->user()->courses()
            ->withCount(['lessons', 'students'])
            ->findOrFail($course);
    }

    private function detailResponse(Course $course): JsonResponse
    {
        $course->loadCount(['lessons', 'students'])->load([
            'lessons',
            'quizzes' => fn ($query) => $query->withCount(['questions', 'attempts']),
        ]);

        return response()->json([
            'course' => $this->courseData($course),
            'lessons' => $course->lessons->map(fn ($lesson): array => [
                'id' => $lesson->id,
                'title' => $lesson->title,
                'type' => $lesson->type,
                'video_url' => $this->lessonVideoUrl($lesson->video_url),
                'content' => $lesson->content,
                'minutes' => (int) $lesson->minutes,
                'position' => (int) $lesson->position,
            ]),
            'quizzes' => $course->quizzes->map(fn ($quiz): array => [
                'id' => $quiz->id,
                'title' => $quiz->title,
                'pass_mark' => (int) $quiz->pass_mark,
                'questions_count' => (int) $quiz->questions_count,
                'attempts_count' => (int) $quiz->attempts_count,
            ]),
        ])->header('Cache-Control', 'no-store');
    }

    private function courseData(Course $course): array
    {
        return [
            'id' => $course->id,
            'title' => $course->title,
            'summary' => $course->summary,
            'description' => $course->description,
            'category' => $course->category,
            'level' => $course->level,
            'price' => (float) $course->price,
            'thumbnail' => $course->thumbnail,
            'is_published' => (bool) $course->is_published,
            'lessons_count' => (int) ($course->getAttribute('lessons_count') ?? 0),
            'students_count' => (int) ($course->getAttribute('students_count') ?? 0),
        ];
    }

    private function lessonVideoUrl(?string $videoUrl): ?string
    {
        if ($videoUrl === null || str_starts_with($videoUrl, 'http')) {
            return $videoUrl;
        }

        return Storage::disk('public')->url($videoUrl);
    }
}
