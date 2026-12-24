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
            ['admin', 'blocked', ['access']],
            ['admin', 'active', ['refresh']],
        ];
    }

    public function test_the_dashboard_returns_counts_activity_rankings_and_recent_users(): void
    {
        $this->travelTo(now()->setDate(2026, 1, 15)->startOfDay());

        $admin = User::factory()->create(['role' => 'admin', 'created_at' => now()->subYear()]);
        $students = User::factory()->count(3)->create();
        $blocked = User::factory()->create(['status' => 'blocked', 'created_at' => now()->subMonth()]);

        $cashier = $this->course('Cashier fundamentals');
        $returns = $this->course('Returns and exchanges');
        $service = $this->course('Customer scenarios');
        $product = $this->course('Product knowledge');
        $inventory = $this->course('Inventory basics', published: false);
        $this->course('Floor safety', published: false);

        $this->enroll($cashier, $students[0], '2025-07-31 23:59:59');
        $this->enroll($returns, $students[0], '2025-08-01 00:00:00', '2025-12-31 23:59:59');
        $this->enroll($returns, $students[1], '2025-12-31 23:59:59');
        $this->enroll($returns, $students[2], '2026-01-01 00:00:00', '2026-01-02 00:00:00');
        $this->enroll($service, $students[0]);
        $this->enroll($service, $students[1], '2025-12-05 00:00:00');
        $this->enroll($product, $students[0], '2025-12-05 00:00:00');
        $this->enroll($inventory, $students[0]);

        $token = $admin->createToken('test', ['access'])->plainTextToken;

        $response = $this->withToken($token)->getJson('/api/admin/dashboard')
            ->assertOk()
            ->assertJsonPath('totals', ['employees' => 4, 'courses' => 4, 'enrollments' => 8, 'completions' => 2])
            ->assertJsonPath('activity', [
                ['month' => 'Aug', 'enrollments' => 1, 'completions' => 0],
                ['month' => 'Sep', 'enrollments' => 0, 'completions' => 0],
                ['month' => 'Oct', 'enrollments' => 0, 'completions' => 0],
                ['month' => 'Nov', 'enrollments' => 0, 'completions' => 0],
                ['month' => 'Dec', 'enrollments' => 3, 'completions' => 1],
                ['month' => 'Jan', 'enrollments' => 3, 'completions' => 1],
            ])
            ->assertJsonCount(5, 'top_courses')
            ->assertJsonPath('top_courses.0', [
                'id' => $returns->id,
                'title' => $returns->title,
                'students' => 3,
                'completed' => 2,
                'average_progress' => 67,
            ])
            ->assertJsonCount(5, 'new_users');

        $this->assertSame(
            [$returns->id, $service->id, $cashier->id, $product->id, $inventory->id],
            array_column($response->json('top_courses'), 'id'),
        );
        $this->assertSame(
            [$students[2]->id, $students[1]->id, $students[0]->id, $blocked->id, $admin->id],
            array_column($response->json('new_users'), 'id'),
        );
        $this->assertSame(['id', 'name', 'role', 'status', 'created_at'], array_keys($response->json('new_users.0')));
    }

    public function test_an_empty_database_returns_zeroes_and_empty_lists(): void
    {
        Sanctum::actingAs((new User)->forceFill(['role' => 'admin', 'status' => 'active']), ['access']);

        $response = $this->getJson('/api/admin/dashboard')
            ->assertOk()
            ->assertJsonPath('totals', array_fill_keys(['employees', 'courses', 'enrollments', 'completions'], 0))
            ->assertJsonPath('top_courses', [])
            ->assertJsonPath('new_users', [])
            ->assertJsonCount(6, 'activity');

        $this->assertSame(array_fill(0, 6, 0), array_column($response->json('activity'), 'enrollments'));
    }

    private function course(string $title, bool $published = true): Course
    {
        return Course::create([
            'title' => $title,
            'summary' => 'Retail training',
            'description' => 'Training for the sales floor.',
            'category' => 'products',
            'is_published' => $published,
        ]);
    }

    // A finished course has 100% progress
    private function enroll(Course $course, User $student, ?string $joined = null, ?string $finished = null): void
    {
        $enrollment = $course->enrollments()->create(['user_id' => $student->id, 'progress' => $finished ? 100 : 0, 'completed_at' => $finished]);
        if ($joined) {
            $enrollment->forceFill(['created_at' => $joined])->save();
        }
    }
}
