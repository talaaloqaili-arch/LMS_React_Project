<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class AdminReportsTest extends TestCase
{
    use RefreshDatabase;

    private const URL = '/api/admin/reports?from=2026-02-01&to=2026-02-03';

    public function test_guests_and_active_instructors_cannot_access_reports(): void
    {
        $this->getJson(self::URL)->assertUnauthorized();
        Sanctum::actingAs(User::factory()->create(['role' => 'instructor', 'status' => 'active']), ['access']);
        $this->getJson(self::URL)->assertForbidden();
    }

    #[DataProvider('invalidDates')]
    public function test_reports_validate_calendar_dates_and_payment_pages(string $query, string $field): void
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
            ['from=2026-02-01&to=2026-02-03&payment_page=0', 'payment_page'],
        ];
    }

    public function test_reports_use_separate_date_boundaries_for_payments_enrollments_users_and_completions(): void
    {
        $this->signInAsAdmin();
        $pos = $this->course('pos');
        $products = $this->course('products');
        $old = $this->course('service');
        $newStudent = User::factory()->create(['created_at' => '2026-02-01 00:00:00']);
        $lastStudent = User::factory()->create(['created_at' => '2026-02-03 23:59:59']);
        $outside = User::factory()->create(['created_at' => '2026-02-04 00:00:00']);
        $oldStudent = User::factory()->create(['created_at' => '2026-01-31 23:59:59']);

        $this->enroll($pos, $newStudent, '2026-02-01 00:00:00', 19.99, '2026-02-01 00:00:00', '2026-02-04 00:00:00');
        $this->enroll($pos, $outside, '2026-02-03 23:59:59', 30.00, '2026-02-04 00:00:00', '2026-02-03 23:59:59');
        $this->enroll($pos, $lastStudent, '2026-02-03 23:59:59', 0, '2026-02-03 23:59:59');
        $this->enroll($products, $oldStudent, '2026-01-31 23:59:59', 5.55, '2026-02-03 23:59:59', '2026-02-01 00:00:00');
        $this->enroll($products, $outside, '2026-02-04 00:00:00', 15.00);
        $this->enroll($old, $oldStudent, '2026-01-31 23:59:59', 99.00, '2026-01-31 23:59:59', '2026-01-31 23:59:59');
        $pos->reviews()->create(['user_id' => $newStudent->id, 'rating' => 4]);

        $this->getJson(self::URL)->assertOk()
            ->assertJsonPath('totals', ['revenue' => 25.54, 'sales' => 2, 'new_users' => 2, 'enrollments' => 3, 'completions' => 2])
            ->assertJsonPath('by_category', [
                ['category' => 'Cashier & POS', 'revenue' => 19.99],
                ['category' => 'Product knowledge', 'revenue' => 5.55],
            ])
            ->assertJsonCount(2, 'top_courses')
            ->assertJsonPath('top_courses.0.id', $pos->id)
            ->assertJsonPath('top_courses.0.students', 3)
            ->assertJsonPath('top_courses.0.rating', 4)
            ->assertJsonPath('top_courses.1.id', $products->id)
            ->assertJsonPath('top_courses.1.students', 0)
            ->assertJsonPath('payments.0.student', $oldStudent->name)
            ->assertJsonPath('payments.0.amount', 5.55)
            ->assertJsonPath('payments.1.amount', 19.99)
            ->assertJsonMissingPath('payments.0.stripe_session_id');

        $this->getJson('/api/admin/reports?from=2026-02-03&to=2026-02-03')->assertOk()
            ->assertJsonPath('totals.revenue', 5.55)
            ->assertJsonPath('totals.sales', 1)
            ->assertJsonPath('totals.new_users', 1);
    }

    public function test_payment_history_pages_do_not_change_period_totals(): void
    {
        $this->signInAsAdmin();
        $course = $this->course('pos');
        $students = User::factory()->count(26)->create();
        foreach ($students as $student) {
            $this->enroll($course, $student, '2026-02-01 00:00:00', 3, '2026-02-03 12:00:00');
        }

        $this->getJson(self::URL)->assertOk()->assertJsonCount(5, 'payments')
            ->assertJsonPath('payments.0.student', $students->last()->name)
            ->assertJsonPath('payment_last_page', 6);
        $this->getJson(self::URL.'&payment_page=6')->assertOk()->assertJsonCount(1, 'payments')
            ->assertJsonPath('payments.0.student', $students->first()->name)
            ->assertJsonPath('totals.sales', 26)->assertJsonPath('totals.revenue', 78);
        $this->getJson(self::URL.'&all_payments=1')->assertOk()->assertJsonCount(26, 'payments')->assertJsonPath('payment_last_page', 1);
    }

    public function test_an_empty_period_returns_zeroes_and_empty_lists(): void
    {
        $this->signInAsAdmin();

        $this->getJson(self::URL)->assertOk()
            ->assertJsonPath('totals', ['revenue' => 0, 'sales' => 0, 'new_users' => 0, 'enrollments' => 0, 'completions' => 0])
            ->assertJsonPath('by_category', [])
            ->assertJsonPath('top_courses', [])
            ->assertJsonPath('payments', []);
    }

    private function signInAsAdmin(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'admin', 'status' => 'active', 'created_at' => '2026-01-01']), ['access']);
    }

    private function course(string $category): Course
    {
        return User::factory()->create(['role' => 'instructor', 'created_at' => '2026-01-01'])->courses()->create([
            'title' => $category, 'summary' => 'Summary', 'description' => 'Description', 'category' => $category,
        ]);
    }

    private function enroll(Course $course, User $user, string $createdAt, float $amount, ?string $paidAt = null, ?string $completedAt = null): void
    {
        $course->enrollments()->make(['user_id' => $user->id, 'amount' => $amount, 'paid_at' => $paidAt, 'completed_at' => $completedAt])
            ->forceFill(['created_at' => $createdAt])->save();
    }
}
