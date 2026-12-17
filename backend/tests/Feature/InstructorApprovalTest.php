<?php

namespace Tests\Feature;

use App\Http\Middleware\EnsureActiveRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class InstructorApprovalTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_list_review_or_decide_applications(): void
    {
        $application = User::factory()->create(['role' => 'instructor', 'status' => 'pending']);
        $url = "/api/admin/approvals/{$application->id}";

        $this->getJson('/api/admin/approvals')->assertUnauthorized();
        $this->getJson($url)->assertUnauthorized();
        $this->patchJson($url, ['decision' => 'approve'])->assertUnauthorized();
        $this->assertSame('pending', $application->refresh()->status);
    }

    #[DataProvider('restrictedReviewers')]
    public function test_restricted_accounts_cannot_list_review_or_decide_applications(string $role, string $status, array $abilities): void
    {
        $application = User::factory()->create(['role' => 'instructor', 'status' => 'pending']);
        $reviewer = User::factory()->create(['role' => $role, 'status' => $status]);
        $url = "/api/admin/approvals/{$application->id}";
        $this->withToken($reviewer->createToken('test', $abilities)->plainTextToken);

        $this->getJson('/api/admin/approvals')->assertForbidden();
        $this->getJson($url)->assertForbidden();
        $this->patchJson($url, ['decision' => 'reject'])->assertForbidden();
        $this->assertSame('pending', $application->refresh()->status);
    }

    public static function restrictedReviewers(): array
    {
        return [
            ['student', 'active', ['access']],
            ['instructor', 'active', ['access']],
            ['admin', 'blocked', ['access']],
            ['admin', 'active', ['refresh']],
        ];
    }

    public function test_the_pending_list_and_details_expose_only_application_fields(): void
    {
        $this->freezeTime();
        $this->signInAsAdmin();
        $pending = User::factory()->count(10)->create(['role' => 'instructor', 'status' => 'pending']);
        $application = User::factory()->create([
            'role' => 'instructor',
            'status' => 'pending',
            'headline' => 'Store supervisor',
            'bio' => 'I train new staff on the checkout floor.',
        ]);
        User::factory()->create(['role' => 'instructor', 'status' => 'active']);
        User::factory()->create(['role' => 'instructor', 'status' => 'rejected']);
        User::factory()->create(['role' => 'instructor', 'status' => 'blocked']);
        User::factory()->create(['role' => 'student', 'status' => 'pending']);

        $response = $this->getJson('/api/admin/approvals')->assertOk()
            ->assertJsonCount(10, 'applications')
            ->assertJsonPath('applications.0.id', $application->id)
            ->assertJsonPath('total', 11)
            ->assertJsonPath('last_page', 2);

        $this->getJson('/api/admin/approvals?page=2')->assertOk()
            ->assertJsonCount(1, 'applications')
            ->assertJsonPath('applications.0.id', $pending[0]->id);
        $this->getJson('/api/admin/approvals?page=0')->assertUnprocessable()->assertJsonValidationErrors('page');

        $details = [
            'id' => $application->id,
            'name' => $application->name,
            'email' => $application->email,
            'headline' => 'Store supervisor',
            'bio' => 'I train new staff on the checkout floor.',
            'created_at' => $application->created_at->toJSON(),
            'status' => 'pending',
        ];
        $this->assertSame($details, $response->json('applications.0'));
        $this->getJson("/api/admin/approvals/{$application->id}")->assertOk()->assertExactJson($details);
    }

    #[DataProvider('ineligibleApplications')]
    public function test_ineligible_accounts_cannot_be_reviewed_approved_or_rejected(string $role, string $status, int $responseStatus): void
    {
        $this->signInAsAdmin();
        $user = User::factory()->create(['role' => $role, 'status' => $status]);
        $url = "/api/admin/approvals/{$user->id}";

        $this->getJson($url)->assertStatus($responseStatus);
        $this->patchJson($url, ['decision' => 'approve'])->assertStatus($responseStatus);
        $this->patchJson($url, ['decision' => 'reject'])->assertStatus($responseStatus);
        $this->assertSame($status, $user->refresh()->status);
    }

    public static function ineligibleApplications(): array
    {
        return [
            ['student', 'pending', 404],
            ['admin', 'pending', 404],
            ['instructor', 'active', 409],
            ['instructor', 'blocked', 409],
            ['instructor', 'rejected', 409],
        ];
    }

    public function test_decisions_update_the_dashboard_and_cannot_be_repeated_or_overwritten(): void
    {
        $this->signInAsAdmin();
        $approved = User::factory()->create(['role' => 'instructor', 'status' => 'pending']);
        $rejected = User::factory()->create(['role' => 'instructor', 'status' => 'pending']);
        $approveUrl = "/api/admin/approvals/{$approved->id}";
        $rejectUrl = "/api/admin/approvals/{$rejected->id}";

        $this->getJson('/api/admin/dashboard')->assertJsonPath('totals.pending_instructors', 2);
        $this->patchJson($approveUrl, ['decision' => 'active'])->assertUnprocessable()->assertJsonValidationErrors('decision');
        $this->patchJson($approveUrl, ['decision' => 'approve'])->assertOk()->assertJsonPath('status', 'active');
        $this->patchJson($approveUrl, ['decision' => 'approve'])->assertConflict();
        $this->patchJson($approveUrl, ['decision' => 'reject'])->assertConflict();
        $this->getJson('/api/admin/dashboard')->assertJsonPath('totals.pending_instructors', 1)->assertJsonPath('totals.instructors', 1);

        $this->patchJson($rejectUrl, ['decision' => 'reject'])->assertOk()->assertJsonPath('status', 'rejected');
        $this->patchJson($rejectUrl, ['decision' => 'reject'])->assertConflict();
        $this->patchJson($rejectUrl, ['decision' => 'approve'])->assertConflict();
        $this->getJson('/api/admin/dashboard')->assertJsonPath('totals.pending_instructors', 0)->assertJsonPath('totals.instructors', 1);
        $this->getJson('/api/admin/approvals?page=2')->assertOk()->assertExactJson([
            'applications' => [],
            'page' => 1,
            'last_page' => 1,
            'total' => 0,
        ]);
        $this->assertSame('active', $approved->refresh()->status);
        $this->assertSame('rejected', $rejected->refresh()->status);
    }

    public function test_instructor_access_follows_approval_and_phase_three_blocking_rules(): void
    {
        $path = '/api/test/instructor-access';
        Route::get($path, fn () => response()->noContent())
            ->middleware(['auth:sanctum', EnsureActiveRole::class.':instructor']);

        $admin = User::factory()->create(['role' => 'admin']);
        $instructor = User::factory()->create(['role' => 'instructor', 'status' => 'pending']);
        $other = User::factory()->create(['role' => 'instructor', 'status' => 'pending']);
        $adminToken = $admin->createToken('access')->plainTextToken;
        $instructorToken = $instructor->createToken('access')->plainTextToken;
        $otherToken = $other->createToken('access')->plainTextToken;
        $approvalUrl = "/api/admin/approvals/{$instructor->id}";
        $statusUrl = "/api/admin/users/{$instructor->id}/status";

        $this->switchToken($instructorToken)->getJson($path)->assertForbidden();
        $this->switchToken($adminToken)->patchJson($approvalUrl, ['decision' => 'approve'])->assertOk();
        $this->switchToken($instructorToken)->getJson($path)->assertNoContent();

        $this->switchToken($adminToken)->patchJson("/api/admin/approvals/{$other->id}", ['decision' => 'reject'])->assertOk();
        $this->switchToken($otherToken)->getJson($path)->assertForbidden();

        $this->switchToken($adminToken)->patchJson($statusUrl, ['action' => 'block'])->assertOk()->assertJsonPath('status', 'blocked');
        $this->switchToken($instructorToken)->getJson($path)->assertUnauthorized();
        $blockedToken = $instructor->createToken('test-blocked')->plainTextToken;
        $this->switchToken($blockedToken)->getJson($path)->assertForbidden();
        $this->switchToken($adminToken)->patchJson($approvalUrl, ['decision' => 'approve'])->assertConflict();
        $this->patchJson($statusUrl, ['action' => 'unblock'])->assertOk()->assertJsonPath('status', 'pending');
        $this->getJson('/api/admin/dashboard')->assertJsonPath('totals.pending_instructors', 1);
        $pendingToken = $instructor->createToken('test-pending')->plainTextToken;
        $this->switchToken($pendingToken)->getJson($path)->assertForbidden();
    }

    private function signInAsAdmin(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $this->withToken($admin->createToken('access')->plainTextToken);
    }

    private function switchToken(string $token): static
    {
        Auth::forgetGuards();

        return $this->withToken($token);
    }
}
