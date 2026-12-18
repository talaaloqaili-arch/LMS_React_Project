<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Quiz;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Tests\TestCase;

class StudentQuizTest extends TestCase
{
    use RefreshDatabase;

    private User $student;

    private User $teacher;

    private Course $course;

    private Quiz $quiz;

    private string $url;

    private array $choice;

    protected function setUp(): void
    {
        parent::setUp();
        $this->student = User::factory()->create(['role' => 'student']);
        $this->teacher = User::factory()->create(['role' => 'instructor']);
        $this->course = $this->teacher->courses()->create([
            'title' => 'Training', 'summary' => 'Summary', 'description' => 'Description',
            'category' => 'Service', 'is_published' => true,
        ]);
        $this->course->enrollments()->create(['user_id' => $this->student->id]);
        $this->quiz = $this->course->quizzes()->create(['title' => 'Test', 'pass_mark' => 75]);
        $question = $this->quiz->questions()->create([
            'type' => 'mcq', 'text' => 'Choose A', 'options' => ['A', 'B', 'C'],
            'correct_option' => 0, 'model_answer' => 'Private explanation', 'points' => 3,
        ]);
        $this->choice = ['question_id' => $question->id, 'selected_option' => 0];
        $this->url = "/api/v1/quizzes/{$this->quiz->id}";
    }

    private function signIn(User $user): void
    {
        Auth::forgetGuards();
        $this->withToken($user->createToken('test', ['access'])->plainTextToken);
    }

    public function test_enrolled_student_can_list_and_open_quizzes_without_answer_keys(): void
    {
        $this->signIn($this->student);
        $this->getJson("/api/v1/courses/{$this->course->id}/quizzes")->assertOk()
            ->assertJsonCount(1, 'data')->assertJsonPath('data.0.questions_count', 1);
        $this->getJson($this->url)->assertOk()->assertJsonPath('data.questions.0.options.0', 'A')
            ->assertJsonMissingPath('data.questions.0.correct_option')
            ->assertJsonMissingPath('data.questions.0.model_answer');
    }

    public function test_weighted_scores_pass_threshold_and_history_order(): void
    {
        $this->signIn($this->student);
        $tf = $this->quiz->questions()->create([
            'type' => 'true_false', 'text' => 'False?', 'options' => ['True', 'False'], 'correct_option' => 1, 'points' => 1,
        ]);
        $first = $this->postJson($this->url.'/submit', ['answers' => [
            ['question_id' => $tf->id, 'selected_option' => 0], $this->choice,
        ]])->assertCreated()->assertJsonPath('data.score', 75)->assertJsonPath('data.passed', true)->json('data.id');
        $second = $this->postJson($this->url.'/submit', ['answers' => [
            ['question_id' => $tf->id, 'selected_option' => 1], [...$this->choice, 'selected_option' => 2],
        ]])->assertCreated()->assertJsonPath('data.score', 25)->assertJsonPath('data.passed', false)->json('data.id');
        $this->getJson($this->url.'/attempts')->assertOk()->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.id', $second)->assertJsonPath('data.1.id', $first)->assertJsonMissingPath('data.0.answers');
        $this->getJson("/api/v1/attempts/$first")->assertOk()->assertJsonPath('data.answers.0.points', 3);
    }

    public function test_mixed_quiz_waits_for_instructor_then_returns_feedback(): void
    {
        $this->signIn($this->student);
        $q = $this->quiz->questions()->create(['type' => 'scenario', 'text' => 'Explain', 'points' => 2, 'model_answer' => 'Private']);
        $this->postJson($this->url.'/submit', ['answers' => [$this->choice, ['question_id' => $q->id, 'selected_option' => 0]]])->assertUnprocessable();
        $id = $this->postJson($this->url.'/submit', ['answers' => [$this->choice, ['question_id' => $q->id, 'text_answer' => 'My reasoning']]])
            ->assertCreated()->assertJsonPath('data.status', 'needs_grading')->assertJsonPath('data.score', null)
            ->assertJsonPath('data.passed', null)->json('data.id');
        $this->signIn($this->teacher);
        $this->postJson("/api/instructor/grading/$id", ['grades' => [['question_id' => $q->id, 'points' => 1, 'feedback' => 'Good']]])->assertOk();
        $this->signIn($this->student);
        $this->getJson("/api/v1/attempts/$id")->assertOk()->assertJsonPath('data.status', 'graded')
            ->assertJsonPath('data.score', 80)->assertJsonPath('data.passed', true)->assertJsonPath('data.answers.1.feedback', 'Good');
    }

    public function test_invalid_answers_do_not_create_attempts(): void
    {
        $this->signIn($this->student);
        foreach ([[], [[...$this->choice, 'question_id' => 999]], [[...$this->choice, 'selected_option' => 3]],
            [[...$this->choice, 'selected_option' => -1]], [[...$this->choice, 'points' => 100]],
            [['question_id' => $this->choice['question_id'], 'text_answer' => 'A']]] as $answers) {
            $this->postJson($this->url.'/submit', compact('answers'))->assertUnprocessable();
        }
        $this->quiz->questions()->create(['type' => 'scenario', 'text' => 'Explain', 'points' => 1]);
        $this->postJson($this->url.'/submit', ['answers' => [$this->choice, $this->choice]])->assertUnprocessable();
        $this->postJson($this->url.'/submit', ['answers' => [$this->choice]])->assertUnprocessable();
        $this->assertDatabaseCount('quiz_attempts', 0);
    }

    public function test_attempts_are_private_even_between_classmates(): void
    {
        $this->signIn($this->student);
        $id = $this->postJson($this->url.'/submit', ['answers' => [$this->choice]])->assertCreated()->json('data.id');
        $other = User::factory()->create(['role' => 'student']);
        $this->course->enrollments()->create(['user_id' => $other->id]);
        $this->signIn($other);
        $this->getJson("/api/v1/attempts/$id")->assertNotFound();
        $this->getJson($this->url.'/attempts')->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_access_requires_active_enrolled_student_and_published_course(): void
    {
        $this->getJson($this->url)->assertUnauthorized();
        $this->signIn($this->teacher);
        $this->getJson($this->url)->assertForbidden();
        $this->signIn(User::factory()->create(['role' => 'student']));
        $this->getJson($this->url)->assertForbidden();
        $this->postJson($this->url.'/submit', ['answers' => [$this->choice]])->assertForbidden();
        $this->signIn($this->student);
        $this->course->update(['is_published' => false]);
        $this->getJson($this->url)->assertNotFound();
        $this->postJson($this->url.'/submit')->assertNotFound();
    }

    public function test_empty_quiz_cannot_be_submitted(): void
    {
        $this->signIn($this->student);
        $this->quiz->questions()->delete();
        $this->postJson($this->url.'/submit',['answers' => []])->assertStatus(409);
    }
}
