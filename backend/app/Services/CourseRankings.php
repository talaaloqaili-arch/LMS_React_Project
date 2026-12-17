<?php

namespace App\Services;

use App\Models\Course;
use Illuminate\Database\Eloquent\Builder;

class CourseRankings
{
    public function top(?ReportPeriod $period = null): array
    {
        $enrolled = fn (Builder $query) => $period?->apply($query, 'created_at');
        $paid = function (Builder $query) use ($period) {
            $query->paid();
            $period?->apply($query, 'paid_at');
        };

        return Course::query()
            ->select(['id', 'title', 'instructor_id'])
            ->with('instructor:id,name')
            ->when($period, fn (Builder $query) => $query
                ->where(fn (Builder $query) => $query
                    ->whereHas('enrollments', $enrolled)
                    ->orWhereHas('enrollments', $paid)))
            ->withCount(['enrollments' => $enrolled])
            ->withSum(['enrollments as revenue' => $paid], 'amount')
            ->withAvg('reviews', 'rating')
            ->orderByDesc('enrollments_count')
            ->orderBy('id')
            ->limit(5)
            ->get()
            ->map(fn (Course $course) => [
                'id' => $course->id,
                'title' => $course->title,
                'instructor' => $course->instructor->name,
                'students' => $course->enrollments_count,
                'revenue' => round((float) $course->revenue, 2),
                'rating' => $course->reviews_avg_rating === null ? null : round($course->reviews_avg_rating, 1),
            ])->all();
    }
}
