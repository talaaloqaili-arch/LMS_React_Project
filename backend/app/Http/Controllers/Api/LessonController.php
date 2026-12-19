<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Lesson;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class LessonController extends Controller
{
    public function store(Request $request, int $course): JsonResponse
    {
        $ownedCourse = $this->ownedCourse($request, $course);
        $data = $request->validate($this->lessonRules());
        $lesson = $ownedCourse->lessons()->create([
            ...$this->lessonData($data),
            'position' => ((int) $ownedCourse->lessons()->max('position')) + 1,
        ]);

        return response()->json($this->responseData($lesson), 201);
    }

    public function update(Request $request, int $lesson): JsonResponse
    {
        $ownedLesson = $this->ownedLesson($request, $lesson);
        $data = $request->validate($this->lessonRules());
        $previousVideo = $ownedLesson->video_url;
        $ownedLesson->fill($this->lessonData($data));
        $ownedLesson->save();

        if ($ownedLesson->video_url !== $previousVideo && $previousVideo !== null) {
            $this->deleteStoredVideo($previousVideo);
        }

        return response()->json($this->responseData($ownedLesson));
    }

    public function destroy(Request $request, int $lesson): JsonResponse
    {
        $ownedLesson = $this->ownedLesson($request, $lesson);
        $videoUrl = $ownedLesson->video_url;
        $ownedLesson->delete();

        if ($videoUrl !== null) {
            $this->deleteStoredVideo($videoUrl);
        }

        return response()->json(['message' => 'Lesson deleted.']);
    }

    public function reorder(Request $request, int $course): JsonResponse
    {
        $ownedCourse = $this->ownedCourse($request, $course);
        $data = $request->validate([
            'lessons' => ['required', 'array'],
            'lessons.*' => ['required', 'integer', 'distinct'],
        ]);

        $lessons = DB::transaction(function () use ($ownedCourse, $data) {
            $currentIds = $ownedCourse->lessons()->lockForUpdate()->pluck('id')->all();
            $requestedIds = array_map('intval', $data['lessons']);

            abort_unless(
                count($currentIds) === count($requestedIds)
                && array_diff($currentIds, $requestedIds) === []
                && array_diff($requestedIds, $currentIds) === [],
                422,
                'The lesson order must include every lesson in this course exactly once.'
            );

            foreach ($requestedIds as $index => $id) {
                $ownedCourse->lessons()->whereKey($id)->update(['position' => $index + 1]);
            }

            return $ownedCourse->lessons()->get();
        });

        return response()->json([
            'lessons' => $lessons->map(fn (Lesson $lesson): array => $this->responseData($lesson)),
        ]);
    }

    private function ownedCourse(Request $request, int $course): Course
    {
        return $request->user()->courses()->findOrFail($course);
    }

    private function ownedLesson(Request $request, int $lesson): Lesson
    {
        return Lesson::query()
            ->whereHas('course', fn ($query) => $query->where('instructor_id', $request->user()->id))
            ->findOrFail($lesson);
    }

    private function lessonRules(): array
    {
        return [
            'title' => ['required', 'string', 'max:150'],
            'type' => ['required', 'in:video,reading'],
            'minutes' => ['required', 'integer', 'between:1,600'],
            'content' => ['nullable', 'string', 'max:50000', 'required_if:type,reading'],
            'video_url' => ['exclude_if:type,reading', 'nullable', 'url', 'max:2048', 'required_without:video'],
            'video' => ['sometimes', 'nullable', 'file', 'mimes:mp4,webm', 'max:102400'],
        ];
    }

    private function lessonData(array $data): array
    {
        $videoUrl = null;
        if ($data['type'] === 'video') {
            if (isset($data['video'])) {
                $videoUrl = $data['video']->storePublicly('lessons', 'public');
                abort_if($videoUrl === false, 500, 'The video could not be stored.');
            } else {
                $videoUrl = $data['video_url'] ?? null;
            }
        }

        return [
            'title' => $data['title'],
            'type' => $data['type'],
            'minutes' => $data['minutes'],
            'content' => $data['content'] ?? null,
            'video_url' => $videoUrl,
        ];
    }

    private function responseData(Lesson $lesson): array
    {
        return [
            'id' => $lesson->id,
            'title' => $lesson->title,
            'type' => $lesson->type,
            'minutes' => (int) $lesson->minutes,
            'content' => $lesson->content,
            'video_url' => $lesson->video_url === null || str_starts_with($lesson->video_url, 'http')
                ? $lesson->video_url
                : Storage::disk('public')->url($lesson->video_url),
            'position' => (int) $lesson->position,
        ];
    }

    private function deleteStoredVideo(string $videoUrl): void
    {
        if (! str_starts_with($videoUrl, 'http') && ! Storage::disk('public')->delete($videoUrl)) {
            Log::warning('Could not remove a stored lesson video.', ['lesson_video' => $videoUrl]);
        }
    }
}
