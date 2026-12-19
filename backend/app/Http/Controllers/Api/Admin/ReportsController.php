<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Enrollment;
use App\Models\User;
use App\Services\CourseRankings;
use App\Services\ReportPeriod;
use App\Services\TrainingCategory;
use App\Support\PageSize;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReportsController extends Controller
{
    public function __invoke(Request $request, CourseRankings $rankings): JsonResponse
    {
        $data = $request->validate([
            'from' => ['bail', 'required', 'date_format:Y-m-d'],
            'to' => ['bail', 'required', 'date_format:Y-m-d', 'after_or_equal:from'],
            'payment_page' => ['sometimes', 'required', 'integer', 'min:1'],
            'all_payments' => ['sometimes', 'boolean'], // for the CSV file
        ]);

        $period = new ReportPeriod($data['from'], $data['to']);
        $payments = $period->apply(Enrollment::paid(), 'paid_at');
        $categories = (clone $payments)
            ->join('courses', 'courses.id', '=', 'enrollments.course_id')
            ->select('courses.category')
            ->selectRaw('SUM(enrollments.amount) as revenue, COUNT(*) as sales')
            ->groupBy('courses.category')
            ->orderBy('courses.category')
            ->toBase()->get();

        $total = (int) $categories->sum('sales');
        $pageSize = $request->boolean('all_payments') ? max(1, $total) : PageSize::for($total);
        $lastPage = max(1, (int) ceil($total / $pageSize));
        $page = min((int) ($data['payment_page'] ?? 1), $lastPage);
        $history = $payments
            ->with('user:id,name', 'course:id,title')
            ->latest('paid_at')->orderByDesc('id')
            ->forPage($page, $pageSize)
            ->get(['id', 'user_id', 'course_id', 'amount', 'paid_at'])
            ->map(fn (Enrollment $payment) => [
                'id' => $payment->id,
                'student' => $payment->user->name,
                'course' => $payment->course->title,
                'amount' => $payment->amount,
                'paid_at' => $payment->paid_at,
            ]);

        return response()->json([
            'totals' => [
                'revenue' => round((float) $categories->sum('revenue'), 2),
                'sales' => $total,
                'new_users' => $period->apply(User::query(), 'created_at')->count(),
                'enrollments' => $period->apply(Enrollment::query(), 'created_at')->count(),
                'completions' => $period->apply(Enrollment::query(), 'completed_at')->count(),
            ],
            'by_category' => $categories->map(fn ($category) => [
                'category' => TrainingCategory::label($category->category),
                'revenue' => round((float) $category->revenue, 2),
            ]),
            'top_courses' => $rankings->top($period),
            'payments' => $history,
            'payment_page' => $page,
            'payment_last_page' => $lastPage,
        ])->header('Cache-Control', 'no-store');
    }
}
