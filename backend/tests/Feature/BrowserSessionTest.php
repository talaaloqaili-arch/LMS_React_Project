<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Tests\TestCase;

class BrowserSessionTest extends TestCase
{
    use RefreshDatabase;

    private function login(User $user)
    {
        return $this->postJson('/api/login', ['email' => $user->email, 'password' => 'password'], ['X-Refresh-Cookie' => '1']);
    }

    private function refresh(?string $cookie)
    {
        Auth::forgetGuards();

        return $this->withCredentials()->withUnencryptedCookie('refresh_token', (string) $cookie)->postJson('/api/refresh');
    }

    public function test_the_refresh_token_is_only_in_a_protected_cookie(): void
    {
        $response = $this->login(User::factory()->create())->assertOk()->assertJsonMissingPath('refresh_token');
        $cookie = $response->getCookie('refresh_token', false);

        $this->assertTrue($cookie->isHttpOnly());
        $this->assertSame('lax', $cookie->getSameSite());
        $this->assertSame('/api', $cookie->getPath());
    }

    public function test_the_cookie_refreshes_the_session_once(): void
    {
        $old = $this->login(User::factory()->create())->getCookie('refresh_token', false)->getValue();
        $new = $this->refresh($old)->assertOk()->assertJsonMissingPath('refresh_token')->getCookie('refresh_token', false)->getValue();

        $this->assertNotSame($old, $new);
        $this->refresh($old)->assertNoContent()->assertCookieExpired('refresh_token');
        $this->refresh($new)->assertOk();
    }

    public function test_logout_deletes_the_cookie_and_the_tokens(): void
    {
        $access = $this->login(User::factory()->create())->json('access_token');
        Auth::forgetGuards();

        $this->withToken($access)->postJson('/api/logout')->assertNoContent()->assertCookieExpired('refresh_token');
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_a_blocked_account_gets_a_clear_reason(): void
    {
        $response = $this->login(User::factory()->create(['status' => 'blocked']))->assertForbidden();

        $this->assertStringContainsString('blocked', $response->json('message'));
        $this->assertNull($response->getCookie('refresh_token', false));
    }

    public function test_there_is_no_sign_up(): void
    {
        $this->postJson('/api/register', [
            'name' => 'Nour', 'email' => 'nour@example.org', 'password' => 'example-password', 'password_confirmation' => 'example-password',
        ])->assertNotFound();

        $this->assertDatabaseMissing('users', ['email' => 'nour@example.org']);
    }
}
