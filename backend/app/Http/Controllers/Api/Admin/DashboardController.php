<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\User;
use App\Services\CourseRankings;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Date;

class DashboardController extends Controller
{
    public function __invoke(CourseRankings $rankings): JsonResponse
    {
        $accounts = User::query()->toBase()
            ->selectRaw('COUNT(*) as users')
            ->selectRaw('COUNT(CASE WHEN role = ? THEN 1 END) as students', ['student'])
            ->selectRaw('COUNT(CASE WHEN role = ? AND status = ? THEN 1 END) as instructors', ['instructor', 'active'])
            ->selectRaw('COUNT(CASE WHEN role = ? AND status = ? THEN 1 END) as pending_instructors', ['instructor', 'pending'])
            ->first();

        [$totalRevenue, $monthlyRevenue] = $this->revenue();

        return response()->json([
            'totals' => [
                'users' => (int) $accounts->users,
                'students' => (int) $accounts->students,
                'instructors' => (int) $accounts->instructors,
                'pending_instructors' => (int) $accounts->pending_instructors,
                'courses' => Course::where('is_published', true)->count(),
                'enrollments' => Enrollment::count(),
                'revenue' => $totalRevenue,
            ],
            'revenue' => $monthlyRevenue,
            'top_courses' => $rankings->top(),
            'new_users' => User::query()->latest()->orderByDesc('id')->limit(5)
                ->get(['id', 'name', 'role', 'status', 'created_at']),
        ])->header('Cache-Control', 'no-store');
    }

    private function revenue(): array
    {
        $firstMonth = Date::now()->startOfMonth()->subMonths(5)->toImmutable();
        $payments = Enrollment::paid()->toBase()->selectRaw('SUM(amount) as total');
        $months = [];

        foreach (range(0, 5) as $index) {
            $start = $firstMonth->addMonths($index);
            $months[$index] = $start->format('M');
            $payments->selectRaw(
                "SUM(CASE WHEN paid_at >= ? AND paid_at < ? THEN amount ELSE 0 END) as month_$index",
                [$start, $start->addMonth()],
            );
        }

        $totals = $payments->first();

        return [
            round((float) $totals->total, 2),
            array_map(fn ($index, $month) => [
                'month' => $month,
                'revenue' => round((float) $totals->{"month_$index"}, 2),
            ], array_keys($months), $months),
        ];
    }
}
