<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\QuizAttempt;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class GradingController extends Controller
{
    // The attempts that wait for a grade, the oldest first
    public function index(Request $request): JsonResponse
    {
        $attempts = $this->ownedAttempts($request)
            ->with(['user:id,name', 'quiz.course:id,title', 'quiz.questions'])
            ->where('status', 'needs_grading')
            ->oldest()->oldest('id')
            ->get()
            ->map(fn (QuizAttempt $attempt): array => $this->attemptData($attempt));

        return response()->json($attempts)->header('Cache-Control', 'no-store');
    }

    // Saves the points and the feedback, then counts the final score
    public function save(Request $request, int $attempt): JsonResponse
    {
        $data = $request->validate([
            'grades' => ['present', 'array'],
            'grades.*.question_id' => ['required', 'integer', 'distinct'],
            'grades.*.points' => ['required', 'numeric', 'min:0'],
            'grades.*.feedback' => ['nullable', 'string', 'max:2000'],
        ]);
        $grades = collect($data['grades'])->keyBy('question_id');

        // The lock stops two tabs from grading the same attempt together
        $graded = DB::transaction(function () use ($request, $attempt, $grades): QuizAttempt {
            $owned = $this->ownedAttempts($request)->with('quiz.questions')->lockForUpdate()->findOrFail($attempt);
            abort_if($owned->status === 'graded', 409, 'This test is already graded.');

            $answers = $this->addGrades($owned, $grades);
            $questions = $owned->quiz->questions;
            $total = $questions->sum('points');
            $earned = $answers->whereIn('question_id', $questions->pluck('id'))->sum('points');
            $score = $total ? min(100, (int) round($earned / $total * 100)) : 0;

            $owned->update([
                'answers' => $answers->all(),
                'status' => 'graded',
                'score' => $score,
                'passed' => $score >= $owned->quiz->pass_mark,
            ]);

            return $owned;
        });

        return response()->json(['id' => $graded->id, 'score' => $graded->score, 'passed' => $graded->passed]);
    }

    // Only the tests in the courses of this instructor
    private function ownedAttempts(Request $request): Builder
    {
        return QuizAttempt::query()
            ->whereHas('quiz.course', fn ($query) => $query->where('instructor_id', $request->user()->id));
    }

    // Scenario answers without points
    private function waitingAnswers(QuizAttempt $attempt): Collection
    {
        $scenarios = $attempt->quiz->questions->where('type', 'scenario')->pluck('id');

        return collect($attempt->answers)
            ->filter(fn ($answer): bool => $scenarios->contains($answer['question_id']) && ($answer['points'] ?? null) === null);
    }

    private function addGrades(QuizAttempt $attempt, Collection $grades): Collection
    {
        $answers = collect($attempt->answers);

        foreach ($this->waitingAnswers($attempt) as $index => $answer) {
            $grade = $grades->get($answer['question_id']);
            $max = $attempt->quiz->questions->find($answer['question_id'])->points;

            if (! $grade) {
                throw ValidationException::withMessages(['grades' => 'Give points to every answer.']);
            }
            if ($grade['points'] > $max) {
                throw ValidationException::withMessages(['grades' => "The points cannot be more than {$max}."]);
            }

            $answers[$index] = [...$answer, 'points' => (float) $grade['points'], 'feedback' => $grade['feedback'] ?? null];
        }

        return $answers;
    }

    private function attemptData(QuizAttempt $attempt): array
    {
        $questions = $attempt->quiz->questions->keyBy('id');
        $others = $questions->where('type', '!=', 'scenario');

        return [
            'id' => $attempt->id,
            'student' => $attempt->user->name,
            'quiz' => $attempt->quiz->title,
            'course' => $attempt->quiz->course->title,
            'created_at' => $attempt->created_at,
            // The questions that the system graded alone
            'auto_points' => collect($attempt->answers)->whereIn('question_id', $others->keys())->sum('points'),
            'auto_max' => $others->sum('points'),
            'answers' => $this->waitingAnswers($attempt)->map(fn (array $answer): array => [
                'question_id' => $answer['question_id'],
                'question' => $questions[$answer['question_id']]->text,
                'model_answer' => $questions[$answer['question_id']]->model_answer,
                'max_points' => $questions[$answer['question_id']]->points,
                'text_answer' => $answer['text_answer'] ?? null,
            ])->values(),
        ];
    }
}
