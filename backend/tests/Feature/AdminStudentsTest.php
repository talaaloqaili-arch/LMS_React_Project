<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminStudentsTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $role, string $name): User
    {
        return User::factory()->create(['role' => $role, 'name' => $name])->refresh();
    }

    private function course(string $title): Course
    {
        return Course::create([
            'title' => $title, 'summary' => 'S', 'description' => 'D', 'category' => 'pos',
            'level' => 'beginner', 'is_published' => true,
        ]);
    }

    public function test_the_admin_sees_every_employee_in_every_course_with_scores(): void
    {
        $admin = $this->user('admin', 'Admin');
        $sara = $this->user('student', 'Sara');
        $hadi = $this->user('student', 'Hadi');
        $course = $this->course('Cash desk');
        $other = $this->course('Service');

        $course->enrollments()->create(['user_id' => $sara->id, 'progress' => 100, 'completed_at' => now()]);
        $this->travel(1)->minutes();
        $course->enrollments()->create(['user_id' => $hadi->id, 'progress' => 40]);
        $this->travel(1)->minutes();
        $other->enrollments()->create(['user_id' => $sara->id, 'progress' => 10]);

        $quiz = $course->quizzes()->create(['title' => 'Test', 'pass_mark' => 70]);
        foreach ([80, 91] as $score) {
            $quiz->attempts()->create(['user_id' => $sara->id, 'status' => 'graded', 'score' => $score, 'passed' => true]);
        }
        $quiz->attempts()->create(['user_id' => $hadi->id, 'status' => 'needs_grading']);
        $other->quizzes()->create(['title' => 'Other', 'pass_mark' => 70])->attempts()
            ->create(['user_id' => $sara->id, 'status' => 'graded', 'score' => 5]);

        Sanctum::actingAs($admin, ['access']);
        $this->getJson('/api/admin/students')->assertOk()->assertJsonCount(3)
            ->assertJsonPath('0.name', 'Sara')->assertJsonPath('0.course', 'Service')->assertJsonPath('0.average_score', 5)
            ->assertJsonPath('1.name', 'Hadi')->assertJsonPath('1.average_score', null)->assertJsonPath('1.progress', 40)
            ->assertJsonPath('2.name', 'Sara')->assertJsonPath('2.average_score', 86)->assertJsonPath('2.course', 'Cash desk');
    }

    public function test_the_details_show_all_the_courses_of_the_employee(): void
    {
        $admin = $this->user('admin', 'Admin');
        $sara = $this->user('student', 'Sara');
        $hadi = $this->user('student', 'Hadi');
        $course = $this->course('Cash desk');
        $other = $this->course('Service');

        $first = $course->lessons()->create(['title' => 'One', 'type' => 'reading', 'position' => 1]);
        $course->lessons()->create(['title' => 'Two', 'type' => 'reading', 'position' => 2]);
        $course->enrollments()->create(['user_id' => $sara->id, 'progress' => 50, 'completed_lessons' => [$first->id => '2026-12-01']]);
        $other->enrollments()->create(['user_id' => $sara->id]);
        $quiz = $course->quizzes()->create(['title' => 'Test', 'pass_mark' => 70]);
        $quiz->attempts()->create(['user_id' => $sara->id, 'status' => 'graded', 'score' => 80, 'passed' => true]);

        Sanctum::actingAs($admin, ['access']);
        $response = $this->getJson("/api/admin/students/{$sara->id}")->assertOk()
            ->assertJsonPath('name', 'Sara')->assertJsonCount(2, 'courses');
        $cashDesk = collect($response->json('courses'))->firstWhere('title', 'Cash desk');
        $this->assertTrue($cashDesk['lessons'][0]['is_done']);
        $this->assertFalse($cashDesk['lessons'][1]['is_done']);
        $this->assertSame(80, $cashDesk['attempts'][0]['score']);

        // An employee who joined no course has nothing to show
        $this->getJson("/api/admin/students/{$hadi->id}")->assertNotFound();
    }

    public function test_only_the_admin_can_open_it(): void
    {
        $this->getJson('/api/admin/students')->assertUnauthorized();
        Sanctum::actingAs($this->user('student', 'X'), ['access']);
        $this->getJson('/api/admin/students')->assertForbidden();
        $this->getJson('/api/admin/students/1')->assertForbidden();
    }
}
