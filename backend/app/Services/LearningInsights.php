<?php

namespace App\Services;

use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;

class LearningInsights
{
    public function __construct(private HardestQuestions $hardestQuestions) {}

    public function forUser(User $user): array
    {
        $platform = $user->role === 'admin';
        $courseScope = Course::query()
            ->when(! $platform, fn (Builder $query) => $query->where('instructor_id', $user->id));
        $courseIds = (clone $courseScope)->select('id');
        $enrollments = Enrollment::whereIn('course_id', $courseIds);
        $quizScope = Quiz::whereIn('course_id', $courseIds);
        $attempts = QuizAttempt::whereIn('quiz_id', (clone $quizScope)->select('id'));

        $courses = $courseScope->select(['id', 'title', 'category'])
            ->withCount(['enrollments', 'enrollments as completed_count' => fn (Builder $query) => $query->whereNotNull('completed_at')])
            ->withAvg('enrollments', 'progress')
            ->withAvg('reviews', 'rating')
            ->orderByDesc('enrollments_count')->orderBy('id')
            ->get()->keyBy('id');

        $grades = $this->quizGrades(clone $attempts);
        $quizzes = $quizScope->orderBy('id')->get(['id', 'course_id', 'title'])
            ->filter(fn (Quiz $quiz) => $courses->has($quiz->course_id))->values();
        $quizCategories = $quizzes->groupBy(fn (Quiz $quiz) => $courses[$quiz->course_id]->category);

        return [
            'scope' => $platform ? 'platform' : 'instructor',
            'learners' => $this->learners($enrollments),
            'courses' => $courses->map(fn (Course $course) => [
                'id' => $course->id,
                'title' => $course->title,
                'enrollments' => $course->enrollments_count,
                'average_progress' => $this->rounded($course->enrollments_avg_progress),
                'completion_rate' => $this->rate($course->completed_count, $course->enrollments_count),
                'rating' => $this->rounded($course->reviews_avg_rating),
            ])->values(),
            'quizzes' => $quizzes->map(function (Quiz $quiz) use ($courses, $grades) {
                $results = $grades->get($quiz->id);
                $graded = (int) ($results->graded ?? 0);

                return [
                    'id' => $quiz->id,
                    'title' => $quiz->title,
                    'course' => $courses[$quiz->course_id]->title,
                    'attempts' => (int) ($results->attempts ?? 0),
                    'graded_attempts' => $graded,
                    'average_score' => $graded ? round($results->points / $graded, 1) : null,
                    'pass_rate' => $this->rate((int) ($results->passes ?? 0), $graded),
                ];
            }),
            'hardest_questions' => $this->hardestQuestions->forQuizzes($quizScope, $attempts),
            'outcomes' => $courses->groupBy('category')->sortKeys()
                ->map(function (Collection $group, string $category) use ($quizCategories, $grades) {
                    $results = $quizCategories->get($category, collect())->map(fn (Quiz $quiz) => $grades->get($quiz->id));
                    $graded = $results->sum('graded');

                    return [
                        'category' => TrainingCategory::label($category),
                        'average_score' => $graded ? round($results->sum('points') / $graded, 1) : null,
                        'completion_rate' => $this->rate($group->sum('completed_count'), $group->sum('enrollments_count')),
                    ];
                })->values(),
        ];
    }

    private function learners(Builder $enrollments): array
    {
        $now = Date::now();
        $totals = (clone $enrollments)->toBase()
            ->selectRaw('COUNT(DISTINCT user_id) AS learners, COUNT(*) AS enrollments, AVG(progress) AS average_progress')
            ->selectRaw('COUNT(completed_at) AS completed')
            ->selectRaw('COUNT(DISTINCT CASE WHEN updated_at BETWEEN ? AND ? THEN user_id END) AS active_learners', [$now->copy()->subDays(30), $now])
            ->first();

        $perLearner = $enrollments->toBase()->selectRaw('AVG(progress) AS progress')->groupBy('user_id');
        $distribution = DB::query()->fromSub($perLearner, 'learners')
            ->selectRaw('COUNT(CASE WHEN progress = 0 THEN 1 END) AS not_started')
            ->selectRaw('COUNT(CASE WHEN progress > 0 AND progress < 50 THEN 1 END) AS below_half')
            ->selectRaw('COUNT(CASE WHEN progress >= 50 AND progress < 100 THEN 1 END) AS at_least_half')
            ->selectRaw('COUNT(CASE WHEN progress >= 100 THEN 1 END) AS complete')
            ->first();

        return [
            'total' => (int) $totals->learners,
            'active' => (int) $totals->active_learners,
            'average_progress' => $this->rounded($totals->average_progress),
            'completion_rate' => $this->rate((int) $totals->completed, (int) $totals->enrollments),
            'distribution' => [
                ['label' => 'Not started', 'value' => (int) $distribution->not_started],
                ['label' => '<50%', 'value' => (int) $distribution->below_half],
                ['label' => '50–<100%', 'value' => (int) $distribution->at_least_half],
                ['label' => '100%', 'value' => (int) $distribution->complete],
            ],
        ];
    }

    private function quizGrades(Builder $attempts): Collection
    {
        return $attempts->toBase()->select('quiz_id')
            ->selectRaw('COUNT(*) AS attempts')
            ->selectRaw("COUNT(CASE WHEN status = 'graded' AND score IS NOT NULL THEN 1 END) AS graded")
            ->selectRaw("SUM(CASE WHEN status = 'graded' THEN score ELSE NULL END) AS points")
            ->selectRaw("COUNT(CASE WHEN status = 'graded' AND score IS NOT NULL AND passed = ? THEN 1 END) AS passes", [true])
            ->groupBy('quiz_id')->get()->keyBy('quiz_id');
    }

    private function rate(int $part, int $total): ?float
    {
        return $total ? round(100 * $part / $total, 1) : null;
    }

    private function rounded(mixed $value): ?float
    {
        return $value === null ? null : round((float) $value, 1);
    }
}
