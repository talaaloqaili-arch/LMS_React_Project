<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\DB;

class AchievementService
{
    private const BADGES = [
        'first_step' => ['First step', 'Complete your first lesson', 10, 'lessons', 1],
        'first_quiz' => ['First quiz', 'Submit a quiz', 20, 'attempts', 1],
        'quiz_master' => ['Quiz master', 'Score 100% on a quiz', 50, 'best_score', 100],
        'course_completed' => ['Course completed', 'Finish a course', 100, 'courses', 1],
        'learning_champion' => ['Learning champion', 'Finish five courses', 500, 'courses', 5],
    ];

    public function sync(int $studentId): void
    {
        DB::transaction(function () use ($studentId) {
            // Serialize awards across simultaneous lesson completions and grading.
            $student = User::where('role', 'student')->lockForUpdate()->find($studentId);
            if (! $student) {
                return;
            }

            $badges = $student->badges ?? [];
            $metrics = $this->metrics($student);
            foreach (self::BADGES as $key => [, , $points, $metric, $target]) {
                if (! isset($badges[$key]) && $metrics[$metric] >= $target) {
                    $badges[$key] = now()->toIso8601String();
                    $student->points += $points;
                }
            }

            if ($student->isDirty('points')) {
                $student->badges = $badges;
                $student->save();
            }
        }, attempts: 3);
    }

    public function overview(User $student): array
    {
        $metrics = $this->metrics($student);
        $badges = [];
        foreach (self::BADGES as $key => [$name, $description, $points, $metric, $target]) {
            $earned = $student->badges[$key] ?? null;
            $badges[] = [
                'key' => $key, 'name' => $name, 'description' => $description,
                'points' => $points, 'earned_at' => $earned, 'target' => $target,
                'current' => $earned ? $target : min($target, $metrics[$metric]),
            ];
        }

        return ['points' => (int) $student->points, 'badges' => $badges];
    }

    private function metrics(User $student): array
    {
        $enrollments = $student->enrollments()->get(['progress', 'completed_lessons']);
        $attempts = $student->quizAttempts()
            ->selectRaw("COUNT(*) AS total, MAX(CASE WHEN status = 'graded' THEN score END) AS best_score")
            ->first();

        return [
            'lessons' => (int) $enrollments->contains(fn ($row) => $row->progress > 0 || ! empty($row->completed_lessons)),
            'courses' => $enrollments->where('progress', 100)->count(),
            'attempts' => (int) $attempts->total,
            'best_score' => (int) $attempts->best_score,
        ];
    }
}
