<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class AuthenticationApiTest extends TestCase
{
    use RefreshDatabase;

    private const DATA = [
        'name' => 'Test User',
        'email' => 'student@example.org',
        'password' => 'example-password',
        'password_confirmation' => 'example-password',
    ];

    protected function setUp(): void
    {
        parent::setUp();
        Notification::fake();
    }

    private function bearer(string $token): static
    {
        Auth::forgetGuards();

        return $this->withToken($token);
    }

    public function test_registration_and_signed_verification(): void
    {
        $this->postJson('/api/register', self::DATA)->assertCreated()
            ->assertJsonPath('user.role', 'student')->assertJsonPath('user.status', 'active')
            ->assertJsonMissingPath('user.password');
        $user = User::firstOrFail();
        $this->assertTrue(Hash::check(self::DATA['password'], $user->password));
        Notification::assertSentTo($user, VerifyEmail::class, function ($notification) use ($user) {
            $url = $notification->toMail($user)->actionUrl;
            $this->getJson($url.'&extra=1')->assertForbidden();
            $this->getJson($url)->assertOk();

            return true;
        });
        $this->assertTrue($user->refresh()->hasVerifiedEmail());
        $this->postJson('/api/register', self::DATA)->assertJsonValidationErrors('email');
    }

    public function test_registration_restricts_roles_and_instructors_need_approval(): void
    {
        $this->postJson('/api/register', self::DATA + ['role' => 'admin', 'status' => 'active'])
            ->assertJsonValidationErrors(['role', 'status']);
        $this->postJson('/api/register', self::DATA + ['role' => 'instructor'])
            ->assertCreated()->assertJsonPath('user.status', 'pending');
        $this->postJson('/api/login', self::DATA)->assertForbidden();
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_refresh_without_a_cookie_or_bearer_token_is_a_signed_out_session(): void
    {
        $this->postJson('/api/refresh')->assertNoContent();
    }

    public function test_login_rotation_logout_and_replay(): void
    {
        $this->postJson('/api/register', self::DATA)->assertCreated();
        $pair = $this->postJson('/api/login', self::DATA)->assertOk()->json();
        $this->bearer($pair['access_token'])->getJson('/api/user')->assertOk();
        $this->bearer($pair['access_token'])->postJson('/api/refresh')->assertForbidden();
        $this->bearer($pair['refresh_token'])->getJson('/api/user')->assertForbidden();
        $next = $this->bearer($pair['refresh_token'])->postJson('/api/refresh')->assertOk()->json();
        $this->bearer($pair['refresh_token'])->postJson('/api/refresh')->assertUnauthorized();
        $this->bearer($pair['access_token'])->getJson('/api/user')->assertUnauthorized();
        $this->bearer($next['access_token'])->postJson('/api/logout')->assertNoContent();
        $this->bearer($next['refresh_token'])->postJson('/api/refresh')->assertUnauthorized();
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_expiration_and_admin_access(): void
    {
        User::factory()->create(['email' => self::DATA['email'], 'role' => 'admin']);
        $pair = $this->postJson('/api/admin/login', ['email' => self::DATA['email'], 'password' => 'password'])->assertOk()->json();
        $this->bearer($pair['access_token'])->getJson('/api/admin/session')->assertOk();
        $this->travel(16)->minutes();
        $this->bearer($pair['access_token'])->getJson('/api/user')->assertUnauthorized();
        $this->travel(31)->days();
        $this->bearer($pair['refresh_token'])->postJson('/api/refresh')->assertUnauthorized();
    }

    public function test_password_reset_is_single_use_and_revokes_tokens(): void
    {
        $user = User::factory()->create();
        $user->createToken('old');
        $reply = $this->postJson('/api/forgot-password', ['email' => $user->email])->assertOk();
        $this->postJson('/api/forgot-password', ['email' => 'unknown@example.org'])->assertExactJson($reply->json());
        Notification::assertSentTo($user, ResetPassword::class, function ($notification) use ($user) {
            $this->assertStringContainsString('/password-reset/'.$notification->token, $notification->toMail($user)->actionUrl);
            $data = ['token' => $notification->token, 'email' => $user->email] + self::DATA;
            $this->postJson('/api/reset-password', $data)->assertOk();
            $this->postJson('/api/reset-password', $data)->assertUnprocessable();

            return true;
        });
        $this->assertTrue(Hash::check(self::DATA['password'], $user->refresh()->password));
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_resend_and_password_change_require_access(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('test', ['access'])->plainTextToken;
        $this->bearer($token)->postJson('/api/email/verification-notification')->assertOk();
        Notification::assertSentTo($user, VerifyEmail::class);
        $this->bearer($token)->putJson('/api/password', self::DATA + ['current_password' => 'wrong'])->assertUnprocessable();
        $this->bearer($token)->putJson('/api/password', self::DATA + ['current_password' => 'password'])->assertNoContent();
        $this->assertTrue(Hash::check(self::DATA['password'], $user->refresh()->password));
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_blocked_accounts_and_invalid_credentials_cannot_login(): void
    {
        $user = User::factory()->create(['status' => 'blocked']);
        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'wrong'])->assertUnprocessable();
        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'password'])->assertForbidden();
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }
}
