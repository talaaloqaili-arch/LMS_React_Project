<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Quiz;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class QuizController extends Controller
{
    public function store(Request $request, int $course): JsonResponse
    {
        $ownedCourse = $this->ownedCourse($request, $course);
        $data = $this->validatedQuiz($request);
        $quiz = DB::transaction(function () use ($ownedCourse, $data): Quiz {
            $quiz = $ownedCourse->quizzes()->create([
                'title' => $data['title'],
                'pass_mark' => $data['pass_mark'] ?? 70,
            ]);

            $this->saveQuestions($quiz, $data['questions'] ?? []);

            return $quiz->load('questions');
        });

        return response()->json($this->responseData($quiz), 201);
    }

    public function show(Request $request, int $quiz): JsonResponse
    {
        return response()->json($this->responseData($this->ownedQuiz($request, $quiz)));
    }

    public function update(Request $request, int $quiz): JsonResponse
    {
        $data = $this->validatedQuiz($request, partial: true);
        $ownedQuiz = $this->ownedQuiz($request, $quiz);

        if (array_key_exists('questions', $data) && $ownedQuiz->attempts()->exists()) {
            abort(409, 'Questions cannot be changed after learners have attempted this test.');
        }

        DB::transaction(function () use ($ownedQuiz, $data): void {
            $ownedQuiz->fill(array_intersect_key($data, array_flip(['title', 'pass_mark'])));
            $ownedQuiz->save();

            if (array_key_exists('questions', $data)) {
                $ownedQuiz->questions()->delete();
                $this->saveQuestions($ownedQuiz, $data['questions']);
            }
        });

        return response()->json($this->responseData($this->ownedQuiz($request, $quiz)));
    }

    public function destroy(Request $request, int $quiz): JsonResponse
    {
        $this->ownedQuiz($request, $quiz)->delete();

        return response()->json(['message' => 'Test deleted.']);
    }

    private function validatedQuiz(Request $request, bool $partial = false): array
    {
        $required = $partial ? 'sometimes' : 'required';
        $data = $request->validate([
            'title' => [$required, 'string', 'max:150'],
            'pass_mark' => [$partial ? 'sometimes' : 'nullable', 'integer', 'between:1,100'],
            'questions' => ['sometimes', 'array', 'max:100'],
            'questions.*.type' => ['required', 'in:mcq,true_false,scenario'],
            'questions.*.text' => ['required', 'string', 'max:3000'],
            'questions.*.options' => ['nullable', 'array', 'max:6'],
            'questions.*.options.*' => ['required', 'string', 'max:500'],
            'questions.*.correct_option' => ['nullable', 'integer', 'min:0'],
            'questions.*.model_answer' => ['nullable', 'string', 'max:3000'],
            'questions.*.points' => ['sometimes', 'required', 'integer', 'between:1,100'],
        ]);

        foreach ($data['questions'] ?? [] as $index => $question) {
            if (in_array($question['type'], ['mcq', 'true_false'], true)) {
                $options = $question['options'] ?? [];
                $correctOption = $question['correct_option'] ?? null;

                if (count($options) < 2 || $correctOption === null || $correctOption >= count($options)) {
                    throw ValidationException::withMessages([
                        "questions.$index.correct_option" => 'Choose a correct option from at least two available options.',
                    ]);
                }
            }
        }

        return $data;
    }

    private function saveQuestions(Quiz $quiz, array $questions): void
    {
        foreach ($questions as $question) {
            $quiz->questions()->create([
                'type' => $question['type'],
                'text' => $question['text'],
                'options' => $question['options'] ?? null,
                'correct_option' => $question['correct_option'] ?? null,
                'model_answer' => $question['model_answer'] ?? null,
                'points' => $question['points'] ?? 1,
            ]);
        }
    }

    private function ownedCourse(Request $request, int $course): Course
    {
        return $request->user()->courses()->findOrFail($course);
    }

    private function ownedQuiz(Request $request, int $quiz): Quiz
    {
        return Quiz::query()
            ->with('questions')
            ->whereHas('course', fn ($query) => $query->where('instructor_id', $request->user()->id))
            ->findOrFail($quiz);
    }

    private function responseData(Quiz $quiz): array
    {
        return [
            'id' => $quiz->id,
            'course_id' => $quiz->course_id,
            'title' => $quiz->title,
            'pass_mark' => (int) $quiz->pass_mark,
            'questions_count' => $quiz->questions->count(),
            'attempts_count' => $quiz->attempts()->count(),
            'questions' => $quiz->questions->map(fn ($question): array => [
                'id' => $question->id,
                'type' => $question->type,
                'text' => $question->text,
                'options' => $question->options,
                'correct_option' => $question->correct_option,
                'model_answer' => $question->model_answer,
                'points' => (int) $question->points,
            ]),
        ];
    }
}
