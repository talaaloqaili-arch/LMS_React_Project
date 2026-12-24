<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Enrollment;
use App\Models\QuizAttempt;
use App\Models\User;
use App\Services\CourseRankings;
use App\Services\ReportPeriod;
use App\Services\TrainingCategory;
use App\Support\PageSize;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

// The training report of a period: who joined, who finished, and the test results
class ReportsController extends Controller
{
    public function __invoke(Request $request, CourseRankings $rankings): JsonResponse
    {
        $data = $request->validate([
            'from' => ['bail', 'required', 'date_format:Y-m-d'],
            'to' => ['bail', 'required', 'date_format:Y-m-d', 'after_or_equal:from'],
            'completion_page' => ['sometimes', 'required', 'integer', 'min:1'],
            'all_completions' => ['sometimes', 'boolean'], // for the CSV file
        ]);

        $period = new ReportPeriod($data['from'], $data['to']);
        $completions = $period->apply(Enrollment::query(), 'completed_at');
        $tests = $period->apply(QuizAttempt::query(), 'created_at')->where('status', 'graded')->toBase()
            ->selectRaw('COUNT(*) as graded, AVG(score) as average')
            ->selectRaw('COUNT(CASE WHEN passed = ? THEN 1 END) as passed', [true])
            ->first();

        $categories = $period->apply(Enrollment::query(), 'enrollments.created_at')->toBase()
            ->join('courses', 'courses.id', '=', 'enrollments.course_id')
            ->select('courses.category')
            ->selectRaw('COUNT(*) as enrollments, COUNT(enrollments.completed_at) as completions')
            ->groupBy('courses.category')
            ->orderBy('courses.category')
            ->get();

        $total = (clone $completions)->count();
        $pageSize = $request->boolean('all_completions') ? max(1, $total) : PageSize::for($total);
        $lastPage = max(1, (int) ceil($total / $pageSize));
        $page = min((int) ($data['completion_page'] ?? 1), $lastPage);
        $history = $completions
            ->with('user:id,name', 'course:id,title')
            ->latest('completed_at')->orderByDesc('id')
            ->forPage($page, $pageSize)
            ->get(['id', 'user_id', 'course_id', 'completed_at'])
            ->map(fn (Enrollment $enrollment) => [
                'id' => $enrollment->id,
                'student' => $enrollment->user->name,
                'course' => $enrollment->course->title,
                'completed_at' => $enrollment->completed_at,
            ]);

        return response()->json([
            'totals' => [
                'new_users' => $period->apply(User::query(), 'created_at')->count(),
                'enrollments' => $period->apply(Enrollment::query(), 'created_at')->count(),
                'completions' => $total,
                'average_score' => $tests->average === null ? null : round((float) $tests->average, 1),
                'pass_rate' => $tests->graded ? round(100 * $tests->passed / $tests->graded, 1) : null,
            ],
            'by_category' => $categories->map(fn ($category) => [
                'category' => TrainingCategory::label($category->category),
                'enrollments' => (int) $category->enrollments,
                'completions' => (int) $category->completions,
            ]),
            'top_courses' => $rankings->top($period),
            'completions' => $history,
            'completion_page' => $page,
            'completion_last_page' => $lastPage,
        ])->header('Cache-Control', 'no-store');
    }
}
