<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class InstructorLessonTest extends TestCase
{
    use RefreshDatabase;

    public function test_only_a_video_lesson_needs_a_video(): void
    {
        $instructor = User::factory()->create(['role' => 'instructor', 'status' => 'active']);
        $course = Course::create(['instructor_id' => $instructor->id, 'title' => 'A', 'summary' => 'A', 'description' => 'A', 'category' => 'pos']);
        Sanctum::actingAs($instructor, ['access']);
        $lesson = ['title' => 'Open the till', 'type' => 'reading', 'minutes' => 5, 'content' => 'Count the float.'];

        $id = $this->postJson("/api/instructor/courses/{$course->id}/lessons", $lesson)->assertCreated()->json('id');
        $this->putJson("/api/instructor/lessons/$id", [...$lesson, 'title' => 'Changed'])->assertOk()->assertJsonPath('title', 'Changed');
        $this->postJson("/api/instructor/courses/{$course->id}/lessons", [...$lesson, 'type' => 'video'])
            ->assertUnprocessable()->assertJsonValidationErrors('video_url');
    }
}
