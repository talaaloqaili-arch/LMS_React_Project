<?php

namespace App\Services;

use App\Models\Question;
use Illuminate\Database\Eloquent\Builder;

class HardestQuestions
{
    public function forQuizzes(Builder $quizzes, Builder $attempts): array
    {
        $questions = Question::whereIn('quiz_id', (clone $quizzes)->reorder()->select('id'))
            ->whereIn('type', ['mcq', 'true_false'])
            ->where('points', '>', 0)
            ->with('quiz:id,title')
            ->get(['id', 'quiz_id', 'text', 'points'])->keyBy('id');

        if ($questions->isEmpty()) {
            return [];
        }

        $results = [];
        foreach ($attempts->where('status', 'graded')->whereNotNull('score')->whereNotNull('answers')
            ->select(['id', 'quiz_id', 'answers'])->lazyById() as $attempt) {
            $seen = [];
            $answers = $attempt->answers;
            if (! is_array($answers)) {
                continue;
            }

            foreach ($answers as $answer) {
                if (! is_array($answer)) {
                    continue;
                }

                $id = filter_var($answer['question_id'] ?? null, FILTER_VALIDATE_INT);
                $question = $questions->get($id);
                $points = $answer['points'] ?? null;
                if (! $question || $question->quiz_id !== $attempt->quiz_id || isset($seen[$id])
                    || ! is_numeric($points) || $points < 0 || $points > $question->points) {
                    continue;
                }

                $seen[$id] = true;
                $results[$id]['answers'] = ($results[$id]['answers'] ?? 0) + 1;
                $results[$id]['correct'] = ($results[$id]['correct'] ?? 0) + (int) ($points == $question->points);
            }
        }

        ksort($results);

        return collect($results)
            ->filter(fn (array $result) => $result['answers'] >= 3)
            ->sortBy([
                fn (array $a, array $b) => ($a['correct'] * $b['answers']) <=> ($b['correct'] * $a['answers']),
                ['answers', 'desc'],
            ])
            ->take(5)
            ->map(function (array $result, int $id) use ($questions) {
                $question = $questions[$id];

                return [
                    'id' => $id,
                    'text' => $question->text,
                    'quiz' => $question->quiz->title,
                    'answers' => $result['answers'],
                    'correct_rate' => round(100 * $result['correct'] / $result['answers'], 1),
                ];
            })->values()->all();
    }
}
