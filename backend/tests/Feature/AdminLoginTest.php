<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminLoginTest extends TestCase
{
    use RefreshDatabase;

    private function enter(string $url, string $role, string $password = 'password')
    {
        $user = User::factory()->create(['role' => $role]);

        return $this->postJson($url, ['email' => $user->email, 'password' => $password], ['X-Refresh-Cookie' => '1']);
    }

    public function test_an_admin_enters_from_the_admin_page(): void
    {
        $this->enter('/api/admin/login', 'admin')->assertOk()
            ->assertJsonPath('user.role', 'admin')->assertCookie('refresh_token');
    }

    public function test_an_admin_cannot_enter_from_the_normal_page(): void
    {
        $this->enter('/api/login', 'admin')->assertUnprocessable()->assertJsonValidationErrors('email');
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_other_users_cannot_enter_from_the_admin_page(): void
    {
        foreach (['student', 'instructor'] as $role) {
            $this->enter('/api/admin/login', $role)->assertUnprocessable()->assertJsonValidationErrors('email');
        }
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_a_wrong_password_does_not_say_who_is_an_admin(): void
    {
        $asAdmin = $this->enter('/api/login', 'admin', 'wrong')->assertUnprocessable()->json('message');
        $asStudent = $this->enter('/api/login', 'student', 'wrong')->assertUnprocessable()->json('message');
        $this->assertSame($asStudent, $asAdmin);
    }
}
