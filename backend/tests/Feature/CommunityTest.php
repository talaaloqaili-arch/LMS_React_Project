<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CommunityTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private User $student;

    private Course $course;

    protected function setUp(): void
    {
        parent::setUp();
        $this->admin = $this->user('admin');
        $this->student = $this->user('student');
        $this->course = Course::create([
            'title' => 'Cash desk', 'summary' => 'S', 'description' => 'D', 'category' => 'pos',
            'level' => 'beginner', 'is_published' => true,
        ]);
        $this->course->enrollments()->create(['user_id' => $this->student->id]);
    }

    private function user(string $role): User
    {
        return User::factory()->create(['role' => $role])->refresh();
    }

    public function test_there_are_no_reviews(): void
    {
        Sanctum::actingAs($this->student, ['access']);
        $this->getJson("/api/v1/courses/{$this->course->id}/reviews")->assertNotFound();
        $this->putJson("/api/v1/courses/{$this->course->id}/review", ['rating' => 5])->assertNotFound();
    }

    public function test_only_learners_of_the_course_and_the_admin_open_the_board(): void
    {
        Sanctum::actingAs($this->user('student'), ['access']);
        $this->getJson("/api/v1/courses/{$this->course->id}/board")->assertForbidden();

        Sanctum::actingAs($this->admin, ['access']);
        $this->getJson("/api/v1/courses/{$this->course->id}/board")->assertOk();
        $this->getJson('/api/v1/courses/999/board')->assertNotFound();
    }

    public function test_a_question_and_the_answer_of_the_admin(): void
    {
        $url = "/api/v1/courses/{$this->course->id}/board";
        Sanctum::actingAs($this->student, ['access']);
        $question = $this->postJson($url, ['body' => 'When do I count the float?'])->assertCreated()
            ->assertJsonPath('data.is_admin', false)->json('data.id');

        Sanctum::actingAs($this->admin, ['access']);
        $answer = $this->postJson($url, ['body' => 'Before the first customer.', 'parent_id' => $question])->assertCreated()
            ->assertJsonPath('data.is_admin', true)->json('data.id');
        $this->postJson($url, ['body' => 'No', 'parent_id' => $answer])->assertNotFound();
        $this->postJson($url, ['body' => ''])->assertUnprocessable();

        $this->getJson($url)->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.replies.0.body', 'Before the first customer.');
    }
}
