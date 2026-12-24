<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminLessonTest extends TestCase
{
    use RefreshDatabase;

    public function test_only_a_video_lesson_needs_a_video(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'status' => 'active']);
        $course = Course::create(['title' => 'A', 'summary' => 'A', 'description' => 'A', 'category' => 'pos']);
        Sanctum::actingAs($admin, ['access']);
        $lesson = ['title' => 'Open the till', 'type' => 'reading', 'minutes' => 5, 'content' => 'Count the float.'];

        $id = $this->postJson("/api/admin/courses/{$course->id}/lessons", $lesson)->assertCreated()->json('id');
        $this->putJson("/api/admin/lessons/$id", [...$lesson, 'title' => 'Changed'])->assertOk()->assertJsonPath('title', 'Changed');
        $this->postJson("/api/admin/courses/{$course->id}/lessons", [...$lesson, 'type' => 'video'])
            ->assertUnprocessable()->assertJsonValidationErrors('video_url');
    }

    public function test_the_admin_manages_every_course_and_an_employee_cannot(): void
    {
        $course = Course::create(['title' => 'A', 'summary' => 'A', 'description' => 'A', 'category' => 'pos']);

        Sanctum::actingAs(User::factory()->create(['role' => 'student']), ['access']);
        $this->getJson('/api/admin/courses')->assertForbidden();
        $this->getJson('/api/instructor/courses')->assertNotFound();

        Sanctum::actingAs(User::factory()->create(['role' => 'admin', 'status' => 'active']), ['access']);
        $this->getJson('/api/admin/courses')->assertOk()->assertJsonPath('0.id', $course->id)->assertJsonMissingPath('0.price');
        $this->postJson('/api/admin/courses', ['title' => 'B', 'summary' => 'B', 'description' => 'B', 'category' => 'pos', 'level' => 'beginner'])
            ->assertCreated()->assertJsonPath('course.title', 'B');
        $this->patchJson("/api/admin/courses/{$course->id}/publish", ['is_published' => true])->assertOk();
    }
}
