<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\QuizAttempt;
use App\Services\InstructorAi;
use App\Services\LearningInsights;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

// The AI only suggests. Nothing here is saved, the instructor decides and saves.
class InstructorAiController extends Controller
{
    public function __construct(private InstructorAi $ai) {}

    // Quiz generator: writes questions from the text of the lessons
    public function questions(Request $request, int $course): JsonResponse
    {
        $ownedCourse = $request->user()->courses()->findOrFail($course);

        $data = $request->validate([
            'lesson_ids' => ['required', 'array'],
            'lesson_ids.*' => ['integer'],
            'types' => ['required', 'array'],
            'types.*' => ['distinct', 'in:mcq,true_false,scenario'],
            'count' => ['required', 'integer', 'between:1,15'],
            'level' => ['required', 'in:easy,medium,hard'],
        ]);

        $lessons = $ownedCourse->lessons()->whereIn('id', $data['lesson_ids'])->get()->filter(fn ($lesson) => filled($lesson->content));
        abort_if($lessons->isEmpty(), 422, 'Choose at least one lesson that has text.');

        return response()->json([
            'questions' => $this->ai->quizQuestions($ownedCourse, $lessons, $data['types'], (int) $data['count'], $data['level']),
        ]);
    }

    // Grading help: points and feedback for the scenario answers that wait for the instructor
    public function grades(Request $request, int $attempt): JsonResponse
    {
        $ownedAttempt = QuizAttempt::with('quiz.questions')
            ->whereHas('quiz.course', fn ($query) => $query->where('instructor_id', $request->user()->id))
            ->findOrFail($attempt);

        $questions = $ownedAttempt->quiz->questions->where('type', 'scenario')->keyBy('id');

        $waiting = collect($ownedAttempt->answers)
            ->filter(fn ($answer) => $questions->has($answer['question_id'] ?? 0)
                && ($answer['points'] ?? null) === null
                && filled($answer['text_answer'] ?? null))
            ->map(fn ($answer) => ['question' => $questions[$answer['question_id']], 'text' => $answer['text_answer']])
            ->values();

        abort_if($waiting->isEmpty(), 409, 'There are no answers waiting for a grade in this attempt.');

        return response()->json(['grades' => $this->ai->suggestGrades($waiting)]);
    }

    // Reads the numbers of the insights page. The numbers have no student names.
    public function insights(Request $request, LearningInsights $insights): JsonResponse
    {
        $numbers = $insights->forUser($request->user());
        abort_if($numbers['learners']['total'] === 0, 422, 'There are no learners yet, so there are no numbers to explain.');

        return response()->json(['findings' => $this->ai->explainInsights($numbers)]);
    }
}
