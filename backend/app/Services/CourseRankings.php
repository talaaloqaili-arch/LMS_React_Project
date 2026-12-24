<?php

namespace App\Services;

use App\Models\Course;
use Illuminate\Database\Eloquent\Builder;

// The 5 courses with the most employees
class CourseRankings
{
    public function top(?ReportPeriod $period = null): array
    {
        $enrolled = fn (Builder $query) => $period?->apply($query, 'created_at');
        $completed = function (Builder $query) use ($period) {
            $query->whereNotNull('completed_at');
            $period?->apply($query, 'completed_at');
        };

        return Course::query()
            ->select(['id', 'title'])
            ->when($period, fn (Builder $query) => $query->whereHas('enrollments', $enrolled))
            ->withCount(['enrollments' => $enrolled, 'enrollments as completed' => $completed])
            ->withAvg('enrollments', 'progress')
            ->orderByDesc('enrollments_count')
            ->orderBy('id')
            ->limit(5)
            ->get()
            ->map(fn (Course $course) => [
                'id' => $course->id,
                'title' => $course->title,
                'students' => $course->enrollments_count,
                'completed' => $course->completed,
                'average_progress' => (int) round((float) $course->enrollments_avg_progress),
            ])->all();
    }
}
