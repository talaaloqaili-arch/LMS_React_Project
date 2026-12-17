<?php

namespace Tests\Feature;

use App\Models\QuizAttempt;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class InstructorGradingTest extends TestCase
{
    use RefreshDatabase;

    private User $instructor;

    private QuizAttempt $attempt;

    private int $scenario;

    protected function setUp(): void
    {
        parent::setUp();

        // One question of 1 point (correct) and one scenario of 4 points that waits
        $this->instructor = $this->user('instructor');
        $course = $this->instructor->courses()->create([
            'title' => 'Cash desk', 'summary' => 'S', 'description' => 'D', 'category' => 'pos',
            'level' => 'beginner', 'price' => 0, 'is_published' => true,
        ]);
        $quiz = $course->quizzes()->create(['title' => 'Test', 'pass_mark' => 70]);
        $choice = $quiz->questions()->create(['type' => 'true_false', 'text' => 'Q1', 'options' => ['True', 'False'], 'correct_option' => 1, 'points' => 1]);
        $this->scenario = $quiz->questions()->create(['type' => 'scenario', 'text' => 'Q2', 'model_answer' => 'Listen', 'points' => 4])->id;
        $this->attempt = $quiz->attempts()->create([
            'user_id' => $this->user('student')->id, 'status' => 'needs_grading',
            'answers' => [
                ['question_id' => $choice->id, 'selected_option' => 1, 'points' => 1],
                ['question_id' => $this->scenario, 'text_answer' => 'I listen', 'points' => null],
            ],
        ]);
    }

    private function user(string $role): User
    {
        return User::factory()->create(['role' => $role])->refresh();
    }

    private function save(array $grades)
    {
        return $this->postJson("/api/instructor/grading/{$this->attempt->id}", ['grades' => $grades]);
    }

    public function test_the_list_shows_only_the_answers_that_wait(): void
    {
        Sanctum::actingAs($this->instructor, ['access']);
        $this->getJson('/api/instructor/grading')->assertOk()->assertJsonCount(1)
            ->assertJsonCount(1, '0.answers')
            ->assertJsonPath('0.answers.0.text_answer', 'I listen')
            ->assertJsonPath('0.answers.0.max_points', 4)
            ->assertJsonPath('0.auto_points', 1)->assertJsonPath('0.auto_max', 1);
    }

    public function test_saving_counts_the_score_and_closes_the_attempt(): void
    {
        Sanctum::actingAs($this->instructor, ['access']);
        $grade = [['question_id' => $this->scenario, 'points' => 2.5, 'feedback' => 'Good start']];

        // 1 + 2.5 of 5 points
        $this->save($grade)->assertOk()->assertJsonPath('score', 70)->assertJsonPath('passed', true);
        $this->attempt->refresh();
        $this->assertSame('graded', $this->attempt->status);
        $this->assertSame('Good start', $this->attempt->answers[1]['feedback']);
        $this->assertSame('I listen', $this->attempt->answers[1]['text_answer']);

        $this->getJson('/api/instructor/grading')->assertOk()->assertJsonCount(0);
        $this->save($grade)->assertConflict();
    }

    public function test_wrong_points_are_not_saved(): void
    {
        Sanctum::actingAs($this->instructor, ['access']);
        $this->save([])->assertUnprocessable();
        $this->save([['question_id' => $this->scenario, 'points' => 5]])->assertUnprocessable();
        $this->save([['question_id' => $this->scenario, 'points' => -1]])->assertUnprocessable();
        $this->save([['question_id' => $this->scenario, 'points' => '']])->assertUnprocessable();
        $this->assertSame('needs_grading', $this->attempt->refresh()->status);
    }

    public function test_other_people_cannot_grade(): void
    {
        $grade = [['question_id' => $this->scenario, 'points' => 4]];
        $this->save($grade)->assertUnauthorized();

        Sanctum::actingAs($this->user('instructor'), ['access']);
        $this->getJson('/api/instructor/grading')->assertOk()->assertJsonCount(0);
        $this->save($grade)->assertNotFound();

        Sanctum::actingAs($this->user('student'), ['access']);
        $this->getJson('/api/instructor/grading')->assertForbidden();
        $this->save($grade)->assertForbidden();
    }
}
