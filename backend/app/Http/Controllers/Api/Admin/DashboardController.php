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
        return response()->json([
            'totals' => [
                'employees' => User::where('role', 'student')->count(),
                'courses' => Course::where('is_published', true)->count(),
                'enrollments' => Enrollment::count(),
                'completions' => Enrollment::whereNotNull('completed_at')->count(),
            ],
            'activity' => $this->activity(),
            'top_courses' => $rankings->top(),
            'new_users' => User::query()->latest()->orderByDesc('id')->limit(5)
                ->get(['id', 'name', 'role', 'status', 'created_at']),
        ])->header('Cache-Control', 'no-store');
    }

    // How many employees joined a course and how many finished one, in each of the last 6 months
    private function activity(): array
    {
        $firstMonth = Date::now()->startOfMonth()->subMonths(5)->toImmutable();
        $query = Enrollment::query()->toBase();

        foreach (range(0, 5) as $index) {
            $start = $firstMonth->addMonths($index);
            $range = [$start, $start->addMonth()];
            $query->selectRaw("COUNT(CASE WHEN created_at >= ? AND created_at < ? THEN 1 END) as joined_$index", $range);
            $query->selectRaw("COUNT(CASE WHEN completed_at >= ? AND completed_at < ? THEN 1 END) as finished_$index", $range);
        }

        $totals = $query->first();

        return array_map(fn (int $index) => [
            'month' => $firstMonth->addMonths($index)->format('M'),
            'enrollments' => (int) $totals->{"joined_$index"},
            'completions' => (int) $totals->{"finished_$index"},
        ], range(0, 5));
    }
}
