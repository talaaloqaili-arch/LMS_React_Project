<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class LearningInsightsTest extends TestCase
{
    use RefreshDatabase;

    public function test_insights_require_authentication(): void
    {
        $this->getJson('/api/insights')->assertUnauthorized();
    }

    #[DataProvider('restrictedAccounts')]
    public function test_restricted_accounts_cannot_view_insights(string $role, string $status, array $abilities): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => $role, 'status' => $status]), $abilities);

        $this->getJson('/api/insights')->assertForbidden();
    }

    public static function restrictedAccounts(): array
    {
        return [
            ['student', 'active', ['access']],
            ['student', 'blocked', ['access']],
            ['admin', 'blocked', ['access']],
            ['admin', 'active', ['refresh']],
        ];
    }

    public function test_insights_calculate_progress_completion_graded_results_and_question_difficulty(): void
    {
        $this->travelTo(now()->setDate(2026, 8, 15)->setTime(12, 0));
        Sanctum::actingAs(User::factory()->create(['role' => 'admin', 'status' => 'active']), ['access']);
        $pos = $this->course('Checkout', 'pos');
        $returns = $this->course('Returns', 'pos');
        $service = $this->course('Service desk', 'service');
        [$one, $two, $three, $four] = User::factory()->count(4)->create()->all();
        $boundary = '2026-07-16 12:00:00';
        $old = '2026-07-16 11:59:59';
        $this->enroll($pos, $one, 100, $boundary, $boundary);
        $this->enroll($pos, $two, 20, $boundary);
        $this->enroll($returns, $one, 0, $old);
        $this->enroll($returns, $three, 100, $old, $old);
        $this->enroll($service, $four, 0, $old);
        $this->enroll($service, $two, 90, $boundary);

        $quiz = $pos->quizzes()->create(['title' => 'Checkout quiz']);
        $pendingQuiz = $returns->quizzes()->create(['title' => 'Returns quiz']);
        $otherQuiz = $service->quizzes()->create(['title' => 'Service quiz']);
        $returnsQuiz = $returns->quizzes()->create(['title' => 'Returns policy']);
        $hard = $this->question($quiz, 'Check the payment before closing the sale', 2);
        $easy = $this->question($quiz, 'Offer the receipt', 1);
        $scenario = $quiz->questions()->create(['type' => 'scenario', 'text' => 'Role play', 'points' => 1]);
        $foreign = $this->question($otherQuiz, 'Service desk question', 1);

        foreach ([[80, true, 0], [50, false, 1], [100, true, 2]] as [$score, $passed, $points]) {
            $this->attempt($quiz, $one, 'graded', $score, $passed, [
                ['question_id' => $hard->id, 'points' => $points],
                ['question_id' => $hard->id, 'points' => 2],
                ['question_id' => $easy->id, 'points' => 1],
                ['question_id' => $scenario->id, 'points' => 0],
                ['question_id' => $foreign->id, 'points' => 0],
            ]);
        }
        $this->attempt($quiz, $two, 'needs_grading', 100, true, [['question_id' => $hard->id, 'points' => 2]]);
        $this->attempt($quiz, $two, 'graded', null, true, [['question_id' => $hard->id, 'points' => 2]]);
        $this->attempt($pendingQuiz, $one, 'needs_grading', null, false);
        $this->attempt($otherQuiz, $two, 'graded', 40, false, [['question_id' => $foreign->id, 'points' => 0]]);
        $this->attempt($returnsQuiz, $three, 'graded', 20, false);

        $this->getJson('/api/insights')->assertOk()
            ->assertJsonPath('learners.total', 4)
            ->assertJsonPath('learners.active', 2)
            ->assertJsonPath('learners.average_progress', 51.7)
            ->assertJsonPath('learners.completion_rate', 33.3)
            ->assertJsonPath('learners.distribution', [
                ['label' => 'Not started', 'value' => 1],
                ['label' => '<50%', 'value' => 0],
                ['label' => '50–<100%', 'value' => 2],
                ['label' => '100%', 'value' => 1],
            ])
            ->assertJsonPath('courses.0', [
                'id' => $pos->id, 'title' => 'Checkout', 'enrollments' => 2,
                'average_progress' => 60, 'completion_rate' => 50,
            ])
            ->assertJsonPath('quizzes.0.attempts', 5)
            ->assertJsonPath('quizzes.0.graded_attempts', 3)
            ->assertJsonPath('quizzes.0.average_score', 76.7)
            ->assertJsonPath('quizzes.0.pass_rate', 66.7)
            ->assertJsonPath('quizzes.1.attempts', 1)
            ->assertJsonPath('quizzes.1.average_score', null)
            ->assertJsonPath('quizzes.1.pass_rate', null)
            ->assertJsonCount(2, 'hardest_questions')
            ->assertJsonPath('hardest_questions.0.id', $hard->id)
            ->assertJsonPath('hardest_questions.0.answers', 3)
            ->assertJsonPath('hardest_questions.0.correct_rate', 33.3)
            ->assertJsonPath('hardest_questions.1.id', $easy->id)
            ->assertJsonPath('outcomes', [
                ['category' => 'Cashier & POS', 'average_score' => 62.5, 'completion_rate' => 50],
                ['category' => 'Customer scenarios', 'average_score' => 40, 'completion_rate' => 0],
            ]);
    }

    public function test_insights_have_empty_lists_and_no_rates_when_data_is_missing(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'admin', 'status' => 'active']), ['access']);

        $this->getJson('/api/insights')->assertOk()
            ->assertJsonPath('learners.total', 0)
            ->assertJsonPath('learners.active', 0)
            ->assertJsonPath('learners.average_progress', null)
            ->assertJsonPath('learners.completion_rate', null)
            ->assertJsonPath('learners.distribution.0.value', 0)
            ->assertJsonPath('courses', [])
            ->assertJsonPath('quizzes', [])
            ->assertJsonPath('hardest_questions', [])
            ->assertJsonPath('outcomes', []);
    }

    private function course(string $title, string $category): Course
    {
        return Course::create(['title' => $title, 'summary' => 'Summary', 'description' => 'Description', 'category' => $category]);
    }

    private function enroll(Course $course, User $user, int $progress, string $updatedAt, ?string $completedAt = null): void
    {
        $course->enrollments()->make(['user_id' => $user->id, 'progress' => $progress, 'completed_at' => $completedAt])
            ->forceFill(['updated_at' => $updatedAt])->save();
    }

    private function question(Quiz $quiz, string $text, int $points): Question
    {
        return $quiz->questions()->create(['type' => 'mcq', 'text' => $text, 'points' => $points]);
    }

    private function attempt(Quiz $quiz, User $learner, string $status, ?int $score, bool $passed, array $answers = []): void
    {
        $quiz->attempts()->create(['user_id' => $learner->id, 'status' => $status, 'score' => $score, 'passed' => $passed, 'answers' => $answers]);
    }
}
