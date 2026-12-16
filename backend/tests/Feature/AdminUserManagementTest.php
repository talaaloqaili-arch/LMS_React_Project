<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class AdminUserManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_all_user_management_routes_require_an_active_admin(): void
    {
        $student = User::factory()->create();
        $statusUrl = "/api/admin/users/{$student->id}/status";
        $userUrl = "/api/admin/users/{$student->id}";

        $this->getJson('/api/admin/users')->assertUnauthorized();
        $this->patchJson($statusUrl, ['action' => 'block'])->assertUnauthorized();
        $this->deleteJson($userUrl)->assertUnauthorized();

        $token = $student->createToken('access')->plainTextToken;
        $this->withToken($token)->getJson('/api/admin/users')->assertForbidden();
        $this->patchJson($statusUrl, ['action' => 'block'])->assertForbidden();
        $this->deleteJson($userUrl)->assertForbidden();

        $this->assertModelExists($student);
        $this->assertSame('active', $student->refresh()->status);
    }

    public function test_search_matches_name_or_email_and_combines_role_and_status_filters(): void
    {
        $this->signInAsAdmin();
        $nameMatch = User::factory()->create(['name' => 'Retail Coach', 'role' => 'instructor', 'status' => 'pending']);
        $emailMatch = User::factory()->create(['email' => 'retail@example.test', 'role' => 'instructor', 'status' => 'active']);
        User::factory()->create(['name' => 'Retail Learner', 'role' => 'student']);
        User::factory()->create(['name' => 'Stockroom Coach', 'role' => 'instructor', 'status' => 'pending']);

        $this->getJson('/api/admin/users?search=RETAIL&role=instructor')
            ->assertOk()
            ->assertJsonPath('total', 2)
            ->assertJsonPath('users.0.id', $emailMatch->id)
            ->assertJsonPath('users.1.id', $nameMatch->id);

        $this->getJson('/api/admin/users?search=RETAIL&role=instructor&status=pending')
            ->assertOk()
            ->assertJsonPath('total', 1)
            ->assertJsonPath('users.0.id', $nameMatch->id)
            ->assertJsonMissingPath('users.0.password')
            ->assertJsonMissingPath('users.0.tokens');
    }

    public function test_search_treats_sql_wildcards_as_literal_characters(): void
    {
        $this->signInAsAdmin();
        $match = User::factory()->create(['name' => 'Team_100%']);
        User::factory()->create(['name' => 'Team X100Y']);

        $query = http_build_query(['search' => '_100%']);
        $this->getJson("/api/admin/users?$query")
            ->assertOk()
            ->assertJsonPath('total', 1)
            ->assertJsonPath('users.0.id', $match->id);
    }

    public function test_pagination_is_stable_and_clamps_pages_that_no_longer_exist(): void
    {
        $this->freezeTime();
        $this->signInAsAdmin();
        $students = User::factory()->count(12)->create();

        $this->getJson('/api/admin/users?role=student')
            ->assertOk()->assertJsonCount(10, 'users')
            ->assertJsonPath('users.0.id', $students[11]->id)
            ->assertJsonPath('users.9.id', $students[2]->id)
            ->assertJsonPath('last_page', 2)
            ->assertJsonPath('total', 12);

        $this->getJson('/api/admin/users?role=student&page=3')
            ->assertOk()->assertJsonCount(2, 'users')
            ->assertJsonPath('page', 2)
            ->assertJsonPath('users.0.id', $students[1]->id);

        $this->getJson('/api/admin/users?role=instructor&page=2')
            ->assertOk()->assertJsonPath('users', [])
            ->assertJsonPath('page', 1)
            ->assertJsonPath('last_page', 1);
    }

    public function test_filters_and_status_actions_are_validated(): void
    {
        $this->signInAsAdmin();
        $instructor = User::factory()->create(['role' => 'instructor', 'status' => 'pending']);

        $this->getJson('/api/admin/users?search[]=test&role=owner&status=approved&page=0')
            ->assertUnprocessable()->assertJsonValidationErrors(['search', 'role', 'status', 'page']);
        $this->patchJson("/api/admin/users/{$instructor->id}/status", ['action' => 'approve'])
            ->assertUnprocessable()->assertJsonValidationErrors(['action']);
        $this->patchJson("/api/admin/users/{$instructor->id}/status", ['status' => 'active'])
            ->assertUnprocessable()->assertJsonValidationErrors(['action']);
        $this->patchJson("/api/admin/users/{$instructor->id}/status", ['action' => 'unblock'])->assertConflict();
        $this->assertSame('pending', $instructor->refresh()->status);
    }

    public function test_blocking_revokes_access_and_refresh_tokens_and_unblocking_a_student_restores_active_status(): void
    {
        $this->signInAsAdmin();
        $student = User::factory()->create();
        $access = $student->createToken('access')->plainTextToken;
        $student->createToken('refresh', ['refresh']);

        $this->patchJson("/api/admin/users/{$student->id}/status", ['action' => 'block'])
            ->assertOk()->assertJsonPath('status', 'blocked')
            ->assertJsonMissingPath('password')->assertJsonMissingPath('tokens');
        $this->assertSame(0, $student->tokens()->count());

        $student->createToken('legacy-access');
        $this->patchJson("/api/admin/users/{$student->id}/status", ['action' => 'unblock'])
            ->assertOk()->assertJsonPath('status', 'active');
        $this->assertSame(0, $student->tokens()->count());

        Auth::forgetGuards();
        $this->withToken($access)->getJson('/api/user')->assertUnauthorized();
    }

    #[DataProvider('instructorStatuses')]
    public function test_unblocking_instructors_always_requires_a_new_approval(string $originalStatus): void
    {
        $this->signInAsAdmin();
        $instructor = User::factory()->create(['role' => 'instructor', 'status' => $originalStatus]);
        $url = "/api/admin/users/{$instructor->id}/status";

        $this->patchJson($url, ['action' => 'block'])->assertOk()->assertJsonPath('status', 'blocked');
        $this->patchJson($url, ['action' => 'unblock'])->assertOk()->assertJsonPath('status', 'pending');
        $this->assertSame('pending', $instructor->refresh()->status);
    }

    public static function instructorStatuses(): array
    {
        return [['active'], ['pending'], ['rejected']];
    }

    public function test_administrators_cannot_be_blocked_unblocked_or_deleted(): void
    {
        $admin = $this->signInAsAdmin();
        $other = User::factory()->create(['role' => 'admin', 'status' => 'blocked']);

        foreach ([$admin, $other] as $account) {
            $url = "/api/admin/users/{$account->id}";
            $this->patchJson("$url/status", ['action' => 'block'])->assertForbidden();
            $this->patchJson("$url/status", ['action' => 'unblock'])->assertForbidden();
            $this->deleteJson($url)->assertForbidden();
            $this->assertModelExists($account);
        }
    }

    public function test_deletion_preserves_courses_payment_records_and_shared_threads(): void
    {
        $this->signInAsAdmin();
        $teacher = User::factory()->create(['role' => 'instructor']);
        [$payer, $sessionOwner, $author, $replyAuthor] = User::factory()->count(4)->create()->all();
        $course = $this->createCourse($teacher);
        $course->enrollments()->create(['user_id' => $payer->id, 'amount' => 39.5, 'paid_at' => now()]);
        $course->enrollments()->create(['user_id' => $sessionOwner->id, 'stripe_session_id' => 'test-session']);
        $thread = $course->boardPosts()->create(['user_id' => $author->id, 'body' => 'Training question']);
        $reply = $course->boardPosts()->create(['user_id' => $replyAuthor->id, 'parent_id' => $thread->id, 'body' => 'Training answer']);

        foreach ([$teacher, $payer, $sessionOwner, $author] as $protected) {
            $this->deleteJson("/api/admin/users/{$protected->id}")->assertConflict();
            $this->assertModelExists($protected);
        }

        $this->assertModelExists($course);
        $this->assertDatabaseCount('enrollments', 2);
        $this->assertModelExists($reply);
    }

    public function test_deletion_removes_an_unprotected_account_its_tokens_and_its_unpaid_progress(): void
    {
        $this->signInAsAdmin();
        $student = User::factory()->create();
        $student->createToken('access');
        $course = $this->createCourse(User::factory()->create(['role' => 'instructor']));
        $progress = $course->enrollments()->create(['user_id' => $student->id, 'progress' => 25]);

        $this->deleteJson("/api/admin/users/{$student->id}")->assertOk()->assertExactJson(['message' => 'User deleted.']);

        $this->assertModelMissing($student);
        $this->assertModelMissing($progress);
        $this->assertSame(0, $student->tokens()->count());
        $this->assertModelExists($course);
    }

    private function signInAsAdmin(): User
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $this->withToken($admin->createToken('access')->plainTextToken);

        return $admin;
    }

    private function createCourse(User $teacher): Course
    {
        return $teacher->courses()->create([
            'title' => 'Retail training',
            'summary' => 'Sales floor essentials',
            'description' => 'Common tasks on the sales floor.',
            'category' => 'products',
        ]);
    }
}
