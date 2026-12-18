<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class StudyAiTest extends TestCase
{
    use RefreshDatabase;

    private User $student;

    private Course $course;

    protected function setUp(): void
    {
        parent::setUp();
        Http::preventStrayRequests();
        config(['ai.key' => 'test-key', 'ai.models' => ['model-a']]);
        $this->student = User::factory()->create(['role' => 'student'])->refresh();
        $this->course = $this->course('Cash desk', 'pos');
        $this->course->lessons()->create(['title' => 'Float', 'type' => 'reading', 'content' => 'Count the float first.', 'minutes' => 5, 'position' => 1]);
        $this->course->enrollments()->create(['user_id' => $this->student->id, 'progress' => 50]);
        Sanctum::actingAs($this->student, ['access']);
    }

    private function course(string $title, string $category): Course
    {
        return User::factory()->create(['role' => 'instructor'])->courses()->create([
            'title' => $title, 'summary' => 'S', 'description' => 'D', 'category' => $category,
            'level' => 'beginner', 'price' => 0, 'is_published' => true,
        ]);
    }

    private function aiSays(string $text): void
    {
        Http::fake(['*' => Http::response(['candidates' => [['content' => ['parts' => [['text' => $text]]]]]])]);
    }

    public function test_the_assistant_answers_from_the_lessons(): void
    {
        $this->aiSays('Count it before the first customer.');
        $this->postJson("/api/v1/courses/{$this->course->id}/assistant", [
            'message' => 'When?', 'history' => [['role' => 'user', 'text' => 'Hi'], ['role' => 'model', 'text' => 'Hello']],
        ])->assertOk()->assertJsonPath('answer', 'Count it before the first customer.');

        Http::assertSent(fn ($request) => str_contains($request['systemInstruction']['parts'][0]['text'], 'Count the float first.')
            && count($request['contents']) === 3);
    }

    public function test_the_assistant_is_only_for_learners_of_the_course(): void
    {
        $other = $this->course('Milk', 'products');
        $this->postJson("/api/v1/courses/{$other->id}/assistant", ['message' => 'Hi'])->assertForbidden();
    }

    public function test_recommendations_keep_only_real_courses_that_the_student_did_not_join(): void
    {
        $next = $this->course('Refunds', 'pos');
        $this->aiSays(json_encode([
            ['course_id' => $this->course->id, 'reason' => 'joined'],
            ['course_id' => 9999, 'reason' => 'not real'],
            ['course_id' => $next->id, 'reason' => 'Good next step'],
        ]));

        foreach ([1, 2] as $time) {
            $this->getJson('/api/v1/me/recommendations')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.reason', 'Good next step');
        }
        Http::assertSentCount(1);
    }

    public function test_recommendations_work_without_the_ai(): void
    {
        config(['ai.key' => null]);
        $this->course('Milk', 'products');
        $this->course('Refunds', 'pos');

        $this->getJson('/api/v1/me/recommendations')->assertOk()->assertJsonCount(2, 'data')->assertJsonPath('data.0.course.title', 'Refunds');
    }
}
