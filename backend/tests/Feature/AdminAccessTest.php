<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class AdminAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_load_the_admin_session(): void
    {
        $this->getJson('/api/admin/session')->assertUnauthorized();
    }

    public function test_an_active_admin_can_load_only_the_required_session_fields(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'status' => 'active']);
        $token = $admin->createToken('access')->plainTextToken;

        $this->withToken($token)->getJson('/api/admin/session')
            ->assertOk()
            ->assertExactJson([
                'id' => $admin->id,
                'name' => $admin->name,
                'role' => 'admin',
                'status' => 'active',
            ]);
    }

    #[DataProvider('restrictedAccounts')]
    public function test_restricted_accounts_cannot_load_the_admin_session(string $role, string $status): void
    {
        $user = User::factory()->create(['role' => $role, 'status' => $status]);
        $token = $user->createToken('access')->plainTextToken;

        $this->withToken($token)->getJson('/api/admin/session')->assertForbidden();
    }

    public static function restrictedAccounts(): array
    {
        return [
            ['student', 'active'],
            ['instructor', 'active'],
            ['instructor', 'pending'],
            ['instructor', 'rejected'],
            ['admin', 'blocked'],
        ];
    }

    #[DataProvider('sessionEndpoints')]
    public function test_a_refresh_only_token_cannot_load_session_data(string $endpoint): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'status' => 'active']);
        $token = $admin->createToken('refresh', ['refresh'])->plainTextToken;

        $this->withToken($token)->getJson($endpoint)->assertForbidden();
    }

    public static function sessionEndpoints(): array
    {
        return [
            ['/api/admin/session'],
            ['/api/user'],
        ];
    }
}
