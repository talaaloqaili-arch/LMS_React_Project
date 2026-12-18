<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Lesson;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class StudentLearningController extends Controller
{
    public function show(Request $request, int $course): JsonResponse
    {
        $course = $this->publishedCourse($course);
        $enrollment = $this->enrollment($request, $course);
        $lessons = $course->lessons()->get(['id', 'title', 'type', 'minutes']);
        $completed = $this->completedLessons($enrollment, $lessons->modelKeys());

        return $this->privateResponse([
            'course' => ['id' => $course->id, 'title' => $course->title],
            'lessons' => $lessons,
            'completed_lessons' => (object) $completed,
            'progress' => $this->progress($completed, $lessons->count()),
        ]);
    }

    public function lesson(Request $request, int $course, int $lesson): JsonResponse
    {
        $course = $this->publishedCourse($course);
        $enrollment = $this->enrollment($request, $course);
        $lesson = $course->lessons()->findOrFail($lesson);
        $video = $lesson->type === 'video' ? $lesson->video_url : null;

        if ($this->isStoredVideo($video)) {
            $video = URL::temporarySignedRoute('student.lesson-video', now()->addHours(2), [
                'course' => $course->id,
                'lesson' => $lesson->id,
                'student' => $enrollment->user_id,
            ], absolute: false);
        } elseif (! is_string($video) || ! preg_match('~^https?://~i', $video)) {
            $video = null;
        }

        return $this->privateResponse([
            'id' => $lesson->id,
            'content' => $lesson->content,
            'video_url' => $video,
        ]);
    }

    public function complete(Request $request, int $course, int $lesson): JsonResponse
    {
        $data = DB::transaction(function () use ($request, $course, $lesson): array {
            $course = $this->publishedCourse($course);
            $enrollment = $this->enrollment($request, $course, lock: true);
            $lessonIds = $course->lessons()->pluck('id')->map(fn ($id): int => (int) $id)->all();
            abort_unless(in_array($lesson, $lessonIds, true), 404);

            $completed = $this->completedLessons($enrollment, $lessonIds);
            $completed[$lesson] ??= now()->toIso8601String();
            $progress = $this->progress($completed, count($lessonIds));

            $enrollment->update([
                'completed_lessons' => (object) $completed,
                'progress' => $progress,
                'completed_at' => $progress === 100 ? ($enrollment->completed_at ?? now()) : null,
            ]);

            return ['completed_lessons' => (object) $completed, 'progress' => $progress];
        });

        return $this->privateResponse($data);
    }

    public function video(Request $request, int $course, int $lesson): BinaryFileResponse
    {
        $course = $this->publishedCourse($course);
        $canWatch = Enrollment::query()
            ->where('course_id', $course->id)
            ->where('user_id', $request->integer('student'))
            ->whereHas('user', fn (Builder $query) => $query->where('role', 'student')->where('status', 'active'))
            ->exists();
        abort_unless($canWatch, 403);

        $video = $course->lessons()->findOrFail($lesson)->video_url;
        $disk = Storage::disk('public');
        abort_unless($this->isStoredVideo($video) && $disk->exists($video), 404);

        return response()->file($disk->path($video), [
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    private function publishedCourse(int $id): Course
    {
        return Course::query()->published()->findOrFail($id);
    }

    private function enrollment(Request $request, Course $course, bool $lock = false): Enrollment
    {
        /** @var HasMany $query */
        $query = $request->user()->enrollments()->where('course_id', $course->id);

        if ($lock) {
            $query->lockForUpdate();
        }

        $enrollment = $query->first();
        abort_unless($enrollment, 403, 'Join this course before opening its lessons.');

        return $enrollment;
    }

    private function completedLessons(Enrollment $enrollment, array $lessonIds): array
    {
        return array_intersect_key($enrollment->completed_lessons ?? [], array_fill_keys($lessonIds, true));
    }

    private function progress(array $completed, int $lessonCount): int
    {
        return $lessonCount === 0 ? 0 : intdiv(count($completed) * 100, $lessonCount);
    }

    private function privateResponse(array $data): JsonResponse
    {
        return response()->json(['data' => $data])->header('Cache-Control', 'private, no-store');
    }

    private function isStoredVideo(?string $video): bool
    {
        return $video !== null && preg_match('~^lessons/[A-Za-z0-9_-]+\.(mp4|webm)$~iD', $video) === 1;
    }
}
