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

    private User $instructor;

    private User $student;

    private Course $course;

    protected function setUp(): void
    {
        parent::setUp();
        $this->instructor = $this->user('instructor');
        $this->student = $this->user('student');
        $this->course = $this->instructor->courses()->create([
            'title' => 'Cash desk', 'summary' => 'S', 'description' => 'D', 'category' => 'pos',
            'level' => 'beginner', 'price' => 0, 'is_published' => true,
        ]);
        $this->course->enrollments()->create(['user_id' => $this->student->id]);
    }

    private function user(string $role): User
    {
        return User::factory()->create(['role' => $role])->refresh();
    }

    public function test_a_learner_rates_a_course_once_and_can_change_it(): void
    {
        $url = "/api/v1/courses/{$this->course->id}";
        $this->getJson("$url/reviews")->assertOk()->assertJsonPath('data.can_review', false)->assertJsonPath('data.average', null);

        Sanctum::actingAs($this->student, ['access']);
        $this->putJson("$url/review", ['rating' => 5, 'comment' => 'Clear'])->assertOk();
        $this->putJson("$url/review", ['rating' => 4])->assertOk();
        $this->getJson("$url/reviews")->assertOk()
            ->assertJsonPath('data.can_review', true)->assertJsonPath('data.mine.rating', 4)
            ->assertJsonPath('data.count', 1)->assertJsonPath('data.reviews.0.rating', 4);
        $this->putJson("$url/review", ['rating' => 6])->assertUnprocessable();
    }

    public function test_a_learner_rates_the_instructor(): void
    {
        $url = "/api/v1/instructors/{$this->instructor->id}";
        Sanctum::actingAs($this->student, ['access']);
        $this->putJson("$url/review", ['rating' => 5])->assertOk();
        $this->getJson($url)->assertOk()->assertJsonPath('data.instructor.reviews_count', 1);
    }

    public function test_only_learners_of_the_course_can_rate_and_open_the_board(): void
    {
        Sanctum::actingAs($this->user('student'), ['access']);
        $this->putJson("/api/v1/courses/{$this->course->id}/review", ['rating' => 1])->assertForbidden();
        $this->putJson("/api/v1/instructors/{$this->instructor->id}/review", ['rating' => 1])->assertForbidden();
        $this->getJson("/api/v1/courses/{$this->course->id}/board")->assertForbidden();

        Sanctum::actingAs($this->user('instructor'), ['access']);
        $this->putJson("/api/v1/courses/{$this->course->id}/review", ['rating' => 1])->assertForbidden();
        $this->getJson("/api/v1/courses/{$this->course->id}/board")->assertNotFound();
    }

    public function test_a_question_and_the_answer_of_the_instructor(): void
    {
        $url = "/api/v1/courses/{$this->course->id}/board";
        Sanctum::actingAs($this->student, ['access']);
        $question = $this->postJson($url, ['body' => 'When do I count the float?'])->assertCreated()->json('data.id');

        Sanctum::actingAs($this->instructor, ['access']);
        $answer = $this->postJson($url, ['body' => 'Before the first customer.', 'parent_id' => $question])->assertCreated()
            ->assertJsonPath('data.is_instructor', true)->json('data.id');
        $this->postJson($url, ['body' => 'No', 'parent_id' => $answer])->assertNotFound();
        $this->postJson($url, ['body' => ''])->assertUnprocessable();

        $this->getJson($url)->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.replies.0.body', 'Before the first customer.');
    }
}
