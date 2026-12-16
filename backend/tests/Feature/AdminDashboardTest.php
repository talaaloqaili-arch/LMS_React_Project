<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class AdminDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_guest_cannot_view_the_dashboard(): void
    {
        $this->getJson('/api/admin/dashboard')->assertUnauthorized();
    }

    #[DataProvider('restrictedAccounts')]
    public function test_the_dashboard_requires_an_active_admin_and_an_access_token(string $role, string $status, array $abilities): void
    {
        $user = User::factory()->create(['role' => $role, 'status' => $status]);
        $token = $user->createToken('test', $abilities)->plainTextToken;

        $this->withToken($token)->getJson('/api/admin/dashboard')->assertForbidden();
    }

    public static function restrictedAccounts(): array
    {
        return [
            ['student', 'active', ['access']],
            ['instructor', 'active', ['access']],
            ['admin', 'blocked', ['access']],
            ['admin', 'active', ['refresh']],
        ];
    }

    public function test_the_dashboard_returns_counts_paid_revenue_rankings_and_recent_users(): void
    {
        $this->travelTo(now()->setDate(2026, 1, 15)->startOfDay());

        $admin = User::factory()->create(['role' => 'admin']);
        $instructor = User::factory()->create(['role' => 'instructor']);
        $students = User::factory()->count(3)->create();
        $pending = User::factory()->create(['role' => 'instructor', 'status' => 'pending']);
        $rejected = User::factory()->create(['role' => 'instructor', 'status' => 'rejected']);
        $blocked = User::factory()->create([
            'role' => 'instructor',
            'status' => 'blocked',
            'created_at' => now()->subYear(),
        ]);

        $cashier = $this->course($instructor, 'Cashier fundamentals');
        $returns = $this->course($instructor, 'Returns and exchanges');
        $service = $this->course($instructor, 'Customer scenarios');
        $product = $this->course($instructor, 'Product knowledge');
        $inventory = $this->course($instructor, 'Inventory basics', published: false);
        $this->course($instructor, 'Floor safety', published: false);

        $this->enroll($cashier, $students[0], 40.25, '2025-07-31 23:59:59');
        $this->enroll($returns, $students[0], 12.10, '2025-08-01 00:00:00');
        $this->enroll($returns, $students[1], 20.20, '2025-12-31 23:59:59');
        $this->enroll($returns, $students[2], 0.30, '2026-01-01 00:00:00');
        $this->enroll($service, $students[0], 100.00);
        $this->enroll($service, $students[1], null, '2025-12-05 00:00:00');
        $this->enroll($product, $students[0], 0.00, '2025-12-05 00:00:00');
        $this->enroll($product, $students[1], -2.00, '2025-12-05 00:00:00');
        $this->enroll($inventory, $students[0]);

        $returns->reviews()->create(['user_id' => $students[0]->id, 'rating' => 5]);
        $returns->reviews()->create(['user_id' => $students[1]->id, 'rating' => 4]);
        $instructor->instructorReviews()->create(['user_id' => $students[0]->id, 'rating' => 1]);

        $token = $admin->createToken('test', ['access'])->plainTextToken;

        $response = $this->withToken($token)->getJson('/api/admin/dashboard')
            ->assertOk()
            ->assertJsonPath('totals', [
                'users' => 8,
                'students' => 3,
                'instructors' => 1,
                'pending_instructors' => 1,
                'courses' => 4,
                'enrollments' => 9,
                'revenue' => 72.85,
            ])
            ->assertJsonPath('revenue', [
                ['month' => 'Aug', 'revenue' => 12.1],
                ['month' => 'Sep', 'revenue' => 0],
                ['month' => 'Oct', 'revenue' => 0],
                ['month' => 'Nov', 'revenue' => 0],
                ['month' => 'Dec', 'revenue' => 20.2],
                ['month' => 'Jan', 'revenue' => 0.3],
            ])
            ->assertJsonCount(5, 'top_courses')
            ->assertJsonPath('top_courses.0', [
                'id' => $returns->id,
                'title' => $returns->title,
                'instructor' => $instructor->name,
                'students' => 3,
                'revenue' => 32.6,
                'rating' => 4.5,
            ])
            ->assertJsonPath('top_courses.1.revenue', 0)
            ->assertJsonPath('top_courses.1.rating', null)
            ->assertJsonPath('top_courses.3.revenue', 40.25)
            ->assertJsonCount(5, 'new_users');

        $this->assertSame(
            [$returns->id, $service->id, $product->id, $cashier->id, $inventory->id],
            array_column($response->json('top_courses'), 'id'),
        );
        $this->assertSame(
            [$rejected->id, $pending->id, $students[2]->id, $students[1]->id, $students[0]->id],
            array_column($response->json('new_users'), 'id'),
        );
        $this->assertNotContains($blocked->id, array_column($response->json('new_users'), 'id'));
        $this->assertSame(['id', 'name', 'role', 'status', 'created_at'], array_keys($response->json('new_users.0')));
    }

    public function test_an_empty_database_returns_zeroes_and_empty_lists(): void
    {
        Sanctum::actingAs((new User)->forceFill(['role' => 'admin', 'status' => 'active']), ['access']);

        $response = $this->getJson('/api/admin/dashboard')
            ->assertOk()
            ->assertJsonPath('totals', array_fill_keys([
                'users', 'students', 'instructors', 'pending_instructors', 'courses', 'enrollments', 'revenue',
            ], 0))
            ->assertJsonPath('top_courses', [])
            ->assertJsonPath('new_users', [])
            ->assertJsonCount(6, 'revenue');

        $this->assertSame(array_fill(0, 6, 0), array_column($response->json('revenue'), 'revenue'));
    }

    private function course(User $instructor, string $title, bool $published = true): Course
    {
        return $instructor->courses()->create([
            'title' => $title,
            'summary' => 'Retail training',
            'description' => 'Training for the sales floor.',
            'category' => 'products',
            'is_published' => $published,
        ]);
    }

    private function enroll(Course $course, User $student, ?float $amount = null, ?string $paidAt = null): void
    {
        $course->enrollments()->create(['user_id' => $student->id, 'amount' => $amount, 'paid_at' => $paidAt]);
    }
}
