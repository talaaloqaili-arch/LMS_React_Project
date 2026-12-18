<?php

namespace App\Http\Controllers;

use App\Models\Enrollment;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

class StudentProgressController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $student = $request->user();
        $courses = $this->courses($student);

        return response()->json(['data' => [
            'summary' => $this->summary($courses),
            'quizzes' => $this->quizStats($student, $courses),
            'courses' => $courses,
        ]])->header('Cache-Control', 'private, no-store');
    }

    private function courses(User $student): Collection
    {
        return $student->enrollments()
            ->whereHas('course', fn ($query) => $query->published())
            ->with('course:id,title')
            ->latest('updated_at')->latest('id')->get()
            ->map(fn (Enrollment $enrollment) => [
                'id' => $enrollment->course_id,
                'title' => $enrollment->course->title,
                'progress' => (int) $enrollment->progress,
                'completed_at' => $enrollment->completed_at,
            ]);
    }

    private function summary(Collection $courses): array
    {
        return [
            'total' => $courses->count(),
            'completed' => $courses->where('progress', 100)->count(),
            'in_progress' => $courses->whereBetween('progress', [1, 99])->count(),
            'not_started' => $courses->where('progress', 0)->count(),
            'overall_progress' => (int) floor($courses->avg('progress') ?? 0),
        ];
    }

    private function quizStats(User $student, Collection $courses): array
    {
        $stats = $student->quizAttempts()
            ->whereHas('quiz', fn ($query) => $query->whereIn('course_id', $courses->pluck('id')))
            ->selectRaw("COUNT(*) AS total, COUNT(CASE WHEN status = 'graded' THEN 1 END) AS graded,
                AVG(CASE WHEN status = 'graded' THEN score END) AS average_score")
            ->first();

        return [
            'attempts' => (int) $stats->total,
            'pending' => $stats->total - $stats->graded,
            'average_score' => $stats->average_score === null ? null : round($stats->average_score, 1),
        ];
    }
}
