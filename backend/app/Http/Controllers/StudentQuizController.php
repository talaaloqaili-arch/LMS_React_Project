<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class StudentQuizController extends Controller
{
    public function index(Request $request, int $course): JsonResponse
    {
        $quizzes = $this->enrolledCourse($request, $course)->quizzes()
            ->select(['id', 'title', 'pass_mark'])
            ->withCount('questions')->orderBy('id')->get();

        return $this->respond($quizzes);
    }

    public function show(Request $request, int $quiz): JsonResponse
    {
        $test = $this->accessibleQuiz($request, $quiz);
        $questions = $test->questions()->orderBy('id')
            ->get(['id', 'type', 'text', 'options', 'points']);

        return $this->respond([...$test->only('id', 'course_id', 'title', 'pass_mark'), 'questions' => $questions]);
    }

    public function submit(Request $request, int $quiz): JsonResponse
    {
        $attempt = DB::transaction(function () use ($request, $quiz): QuizAttempt {
            $test = $this->accessibleQuiz($request, $quiz, lock: true);
            $questions = $test->questions()->orderBy('id')->get();
            abort_if($questions->isEmpty(), 409, 'This quiz has no questions yet.');

            $input = $this->validatedAnswers($request, $questions);
            $answers = $questions->map(fn (Question $question) => $this->gradeAnswer($question, $input->get($question->id)));

            return $test->attempts()->create([
                'user_id' => $request->user()->id,
                'answers' => $answers->all(),
                ...$this->calculateResult($test, $questions, $answers),
            ]);
        });

        return $this->respond($this->summary($attempt), 201);
    }

    public function history(Request $request, int $quiz): JsonResponse
    {
        $test = $this->accessibleQuiz($request, $quiz);
        $attempts = $test->attempts()->where('user_id', $request->user()->id)
            ->orderByDesc('id')->get(['id', 'quiz_id', 'status', 'score', 'passed', 'created_at']);

        return $this->respond($attempts->map($this->summary(...)));
    }

    public function result(Request $request, int $attempt): JsonResponse
    {
        $owned = $request->user()->quizAttempts()->findOrFail($attempt);
        $this->accessibleQuiz($request, $owned->quiz_id);

        return $this->respond([
            ...$this->summary($owned),
            'answers' => collect($owned->answers)->map(fn (array $answer) => Arr::only($answer, ['question_id', 'selected_option', 'text_answer', 'points', 'feedback'])
            )->values(),
        ]);
    }

    private function enrolledCourse(Request $request, int $id): Course
    {
        $course = Course::published()->findOrFail($id);
        abort_unless($request->user()->enrollments()->where('course_id', $id)->exists(), 403, 'Join this course first.');

        return $course;
    }

    private function accessibleQuiz(Request $request, int $id, bool $lock = false): Quiz
    {
        $quiz = Quiz::query()->when($lock, fn ($query) => $query->lockForUpdate())->findOrFail($id);
        $this->enrolledCourse($request, $quiz->course_id);

        return $quiz;
    }

    private function validatedAnswers(Request $request, Collection $questions): Collection
    {
        $data = $request->validate([
            'answers' => ['required', 'array', 'list', 'size:'.$questions->count()],
            'answers.*' => ['array:question_id,selected_option,text_answer'],
            'answers.*.question_id' => ['required', 'integer:strict', 'distinct', Rule::in($questions->pluck('id')->all())],
            'answers.*.selected_option' => ['nullable', 'integer:strict', 'min:0'],
            'answers.*.text_answer' => ['nullable', 'string', 'max:3000'],
        ]);

        $byId = $questions->keyBy('id');
        foreach ($data['answers'] as $index => $answer) {
            $question = $byId->get($answer['question_id']);
            $this->validateAnswerType($question, $answer, $index);
        }

        return collect($data['answers'])->keyBy('question_id');
    }

    private function validateAnswerType(Question $question, array $answer, int $index): void
    {
        if ($question->type === 'scenario') {
            if (blank($answer['text_answer'] ?? null) || isset($answer['selected_option'])) {
                throw ValidationException::withMessages(["answers.$index.text_answer" => 'Enter a written answer.']);
            }
        } elseif (isset($answer['text_answer']) || ! isset($answer['selected_option'])
            || $answer['selected_option'] >= count($question->options ?? [])) {
            throw ValidationException::withMessages(["answers.$index.selected_option" => 'Select an available option.']);
        }
    }

    private function gradeAnswer(Question $question, array $answer): array
    {
        if ($question->type === 'scenario') {
            return ['question_id' => $question->id, 'text_answer' => $answer['text_answer'], 'points' => null];
        }

        $choice = $answer['selected_option'];

        return [
            'question_id' => $question->id,
            'selected_option' => $choice,
            'points' => $choice === $question->correct_option ? $question->points : 0,
        ];
    }

    private function calculateResult(Quiz $quiz, Collection $questions, Collection $answers): array
    {
        if ($answers->containsStrict('points', null)) {
            return ['status' => 'needs_grading', 'score' => null, 'passed' => false];
        }

        $score = (int) round(100 * $answers->sum('points') / $questions->sum('points'));

        return ['status' => 'graded', 'score' => $score, 'passed' => $score >= $quiz->pass_mark];
    }

    private function summary(QuizAttempt $attempt): array
    {
        return [
            ...$attempt->only('id', 'quiz_id', 'status', 'score', 'created_at'),
            'passed' => $attempt->status === 'graded' ? $attempt->passed : null,
        ];
    }

    private function respond(array|Collection $data, int $status = 200): JsonResponse
    {
        return response()->json(['data' => $data], $status)->header('Cache-Control', 'private, no-store');
    }
}
