<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Enrollment;
use App\Models\QuizAttempt;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StudentController extends Controller
{
    // One row for each student in each course of this instructor
    public function index(Request $request): JsonResponse
    {
        $courseIds = $request->user()->courses()->select('id');

        // Average score of each student in each course: ['studentId-courseId' => 85]
        $scores = QuizAttempt::query()
            ->join('quizzes', 'quizzes.id', '=', 'quiz_attempts.quiz_id')
            ->whereIn('quizzes.course_id', $courseIds)
            ->where('quiz_attempts.status', 'graded')
            ->groupBy('quiz_attempts.user_id', 'quizzes.course_id')
            ->selectRaw('quiz_attempts.user_id, quizzes.course_id, AVG(quiz_attempts.score) AS average_score')
            ->get()
            ->mapWithKeys(fn ($row): array => ["{$row->user_id}-{$row->course_id}" => $row->average_score]);

        $students = Enrollment::query()
            ->with(['user:id,name,email', 'course:id,title'])
            ->whereIn('course_id', $courseIds)
            ->latest()->latest('id')
            ->get()
            ->map(function (Enrollment $enrollment) use ($scores): array {
                $score = $scores->get("{$enrollment->user_id}-{$enrollment->course_id}");

                return [
                    'id' => $enrollment->id,
                    'student_id' => $enrollment->user_id,
                    'name' => $enrollment->user->name,
                    'email' => $enrollment->user->email,
                    'course_id' => $enrollment->course_id,
                    'course' => $enrollment->course->title,
                    'progress' => (int) $enrollment->progress,
                    'average_score' => $score === null ? null : (int) round($score),
                    'completed_at' => $enrollment->completed_at,
                    'joined_at' => $enrollment->created_at,
                ];
            });

        return response()->json($students)->header('Cache-Control', 'no-store');
    }

    // Details of one student, only in the courses of this instructor
    public function show(Request $request, int $student): JsonResponse
    {
        $enrollments = Enrollment::query()
            ->with([
                'user:id,name,email',
                'course:id,title',
                'course.lessons:id,course_id,title,position',
                'course.quizzes:id,course_id,title',
                'course.quizzes.attempts' => fn ($query) => $query->where('user_id', $student)->latest()->latest('id'),
            ])
            ->where('user_id', $student)
            ->whereIn('course_id', $request->user()->courses()->select('id'))
            ->latest()->latest('id')
            ->get();

        // A student of another instructor looks the same as a student that does not exist
        abort_if($enrollments->isEmpty(), 404);

        return response()->json([
            'id' => $student,
            'name' => $enrollments[0]->user->name,
            'email' => $enrollments[0]->user->email,
            'courses' => $enrollments->map(fn (Enrollment $enrollment): array => $this->courseData($enrollment)),
        ])->header('Cache-Control', 'no-store');
    }

    private function courseData(Enrollment $enrollment): array
    {
        $course = $enrollment->course;
        // Saved like this: {"lesson id": "date"}
        $done = $enrollment->completed_lessons ?? [];

        return [
            'id' => $course->id,
            'title' => $course->title,
            'progress' => (int) $enrollment->progress,
            'joined_at' => $enrollment->created_at,
            'completed_at' => $enrollment->completed_at,
            'lessons' => $course->lessons->map(fn ($lesson): array => [
                'id' => $lesson->id,
                'title' => $lesson->title,
                'is_done' => isset($done[$lesson->id]),
            ]),
            'attempts' => $course->quizzes->flatMap(fn ($quiz) => $quiz->attempts->map(fn ($attempt): array => [
                'id' => $attempt->id,
                'quiz' => $quiz->title,
                'score' => $attempt->status === 'graded' ? $attempt->score : null,
                'passed' => $attempt->passed,
                'created_at' => $attempt->created_at,
            ]))->values(),
        ];
    }
}
