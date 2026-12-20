<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_every_role_has_an_account_page(): void
    {
        $this->getJson('/api/profile')->assertUnauthorized();

        foreach (['student' => 'My courses', 'instructor' => 'Published courses', 'admin' => 'Students'] as $role => $firstNumber) {
            $user = User::factory()->create(['role' => $role, 'status' => 'active']);
            Sanctum::actingAs($user, ['access']);
            $this->getJson('/api/profile')->assertOk()
                ->assertJsonPath('user.id', $user->id)->assertJsonPath('stats.0.label', $firstNumber)
                ->assertJsonMissingPath('user.password');
        }
    }

    public function test_a_user_changes_his_name_but_not_his_role_or_email(): void
    {
        $student = User::factory()->create(['role' => 'student', 'status' => 'active', 'email' => 'sara@lms.test']);
        Sanctum::actingAs($student, ['access']);

        $this->patchJson('/api/profile', ['name' => 'Sara M', 'role' => 'admin', 'email' => 'x@lms.test', 'points' => 999, 'bio' => 'x'])
            ->assertOk()->assertJsonPath('user.name', 'Sara M');

        $student = User::find($student->id);
        $this->assertSame(['Sara M', 'student', 'sara@lms.test', 0, null], [$student->name, $student->role, $student->email, $student->points, $student->bio]);
        $this->patchJson('/api/profile', ['name' => ''])->assertJsonValidationErrors('name');
    }

    public function test_an_instructor_also_changes_his_position_and_bio(): void
    {
        Sanctum::actingAs(User::factory()->create(['role' => 'instructor', 'status' => 'active']), ['access']);

        $this->patchJson('/api/profile', ['name' => 'Omar', 'headline' => 'Store manager', 'bio' => 'Hello'])
            ->assertOk()->assertJsonPath('user.headline', 'Store manager')->assertJsonPath('user.bio', 'Hello');
        $this->patchJson('/api/profile', ['name' => 'Omar'])->assertJsonValidationErrors('headline');
    }
}
