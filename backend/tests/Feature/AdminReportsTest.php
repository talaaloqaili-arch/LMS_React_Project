<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Quiz;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class AdminReportsTest extends TestCase
{
    use RefreshDatabase;

    private const URL = '/api/admin/reports?from=2026-02-01&to=2026-02-03';

    public function test_guests_and_employees_cannot_access_reports(): void
    {
        $this->getJson(self::URL)->assertUnauthorized();
        Sanctum::actingAs(User::factory()->create(['role' => 'student', 'status' => 'active']), ['access']);
        $this->getJson(self::URL)->assertForbidden();
    }

    #[DataProvider('invalidDates')]
    public function test_reports_validate_calendar_dates_and_pages(string $query, string $field): void
    {
        $this->signInAsAdmin();
        $this->getJson('/api/admin/reports?'.$query)->assertUnprocessable()->assertJsonValidationErrors($field);
    }

    public static function invalidDates(): array
    {
        return [
            ['', 'from'],
            ['from=2026-02-30&to=2026-03-01', 'from'],
            ['from=2026-02-02&to=2026-02-01', 'to'],
            ['from=2026-02-01T00%3A00%3A00Z&to=2026-02-03', 'from'],
            ['from=2026-02-01&to=2026-02-03&completion_page=0', 'completion_page'],
        ];
    }

    public function test_reports_use_separate_date_boundaries_for_enrollments_users_completions_and_tests(): void
    {
        $this->signInAsAdmin();
        $pos = $this->course('pos');
        $products = $this->course('products');
        $old = $this->course('service');
        $newStudent = User::factory()->create(['created_at' => '2026-02-01 00:00:00']);
        $lastStudent = User::factory()->create(['created_at' => '2026-02-03 23:59:59']);
        $outside = User::factory()->create(['created_at' => '2026-02-04 00:00:00']);
        $oldStudent = User::factory()->create(['created_at' => '2026-01-31 23:59:59']);

        $this->enroll($pos, $newStudent, '2026-02-01 00:00:00', '2026-02-04 00:00:00');
        $this->enroll($pos, $outside, '2026-02-03 23:59:59', '2026-02-03 23:59:59');
        $this->enroll($pos, $lastStudent, '2026-02-03 23:59:59');
        $this->enroll($products, $oldStudent, '2026-01-31 23:59:59', '2026-02-01 00:00:00');
        $this->enroll($products, $outside, '2026-02-04 00:00:00');
        $this->enroll($old, $oldStudent, '2026-01-31 23:59:59', '2026-01-31 23:59:59');

        $quiz = $pos->quizzes()->create(['title' => 'Test', 'pass_mark' => 70]);
        $this->attempt($quiz, $newStudent, '2026-02-02 10:00:00', 80, true);
        $this->attempt($quiz, $lastStudent, '2026-02-03 10:00:00', 40, false);
        $this->attempt($quiz, $outside, '2026-02-04 10:00:00', 100, true);
        $this->attempt($quiz, $outside, '2026-02-03 11:00:00', null, false, 'needs_grading');

        $this->getJson(self::URL)->assertOk()
            ->assertJsonPath('totals', ['new_users' => 2, 'enrollments' => 3, 'completions' => 2, 'average_score' => 60, 'pass_rate' => 50])
            ->assertJsonPath('by_category', [['category' => 'Cashier & POS', 'enrollments' => 3, 'completions' => 2]])
            ->assertJsonCount(1, 'top_courses')
            ->assertJsonPath('top_courses.0.id', $pos->id)
            ->assertJsonPath('top_courses.0.students', 3)
            ->assertJsonPath('top_courses.0.completed', 1)
            ->assertJsonPath('completions.0.student', $outside->name)
            ->assertJsonPath('completions.1.student', $oldStudent->name)
            ->assertJsonPath('completions.1.course', $products->title);

        $this->getJson('/api/admin/reports?from=2026-02-03&to=2026-02-03')->assertOk()
            ->assertJsonPath('totals.completions', 1)
            ->assertJsonPath('totals.new_users', 1);
    }

    public function test_completion_pages_do_not_change_period_totals(): void
    {
        $this->signInAsAdmin();
        $course = $this->course('pos');
        $students = User::factory()->count(26)->create();
        foreach ($students as $student) {
            $this->enroll($course, $student, '2026-02-01 00:00:00', '2026-02-03 12:00:00');
        }

        $this->getJson(self::URL)->assertOk()->assertJsonCount(5, 'completions')
            ->assertJsonPath('completions.0.student', $students->last()->name)
            ->assertJsonPath('completion_last_page', 6);
        $this->getJson(self::URL.'&completion_page=6')->assertOk()->assertJsonCount(1, 'completions')
            ->assertJsonPath('completions.0.student', $students->first()->name)
            ->assertJsonPath('totals.completions', 26);
        $this->getJson(self::URL.'&all_completions=1')->assertOk()->assertJsonCount(26, 'completions')->assertJsonPath('completion_last_page', 1);
    }

    public function test_an_empty_period_returns_zeroes_and_empty_lists(): void
    {
        $this->signInAsAdmin();

        $this->getJson(self::URL)->assertOk()
            ->assertJsonPath('totals', ['new_users' => 0, 'enrollments' => 0, 'completions' => 0, 'average_score' => null, 'pass_rate' => null])
            ->assertJsonPath('by_category', [])
            ->assertJsonPath('top_courses', [])
            ->assertJsonPath('completions', []);
    }

    private function signInAsAdmin(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'admin', 'status' => 'active', 'created_at' => '2026-01-01']), ['access']);
    }

    private function course(string $category): Course
    {
        return Course::create(['title' => $category, 'summary' => 'Summary', 'description' => 'Description', 'category' => $category]);
    }

    private function enroll(Course $course, User $user, string $createdAt, ?string $completedAt = null): void
    {
        $course->enrollments()->make(['user_id' => $user->id, 'completed_at' => $completedAt])
            ->forceFill(['created_at' => $createdAt])->save();
    }

    private function attempt(Quiz $quiz, User $user, string $createdAt, ?int $score, bool $passed, string $status = 'graded'): void
    {
        $quiz->attempts()->make(['user_id' => $user->id, 'status' => $status, 'score' => $score, 'passed' => $passed, 'answers' => []])
            ->forceFill(['created_at' => $createdAt])->save();
    }
}
