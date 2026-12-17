<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class InstructorStudentsTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $role, string $name): User
    {
        return User::factory()->create(['role' => $role, 'name' => $name])->refresh();
    }

    private function courseOf(User $instructor, string $title): Course
    {
        return $instructor->courses()->create([
            'title' => $title, 'summary' => 'S', 'description' => 'D', 'category' => 'pos',
            'level' => 'beginner', 'price' => 0, 'is_published' => true,
        ]);
    }

    public function test_an_instructor_sees_only_his_students_with_their_scores(): void
    {
        $instructor = $this->user('instructor', 'Omar');
        $sara = $this->user('student', 'Sara');
        $hadi = $this->user('student', 'Hadi');
        $course = $this->courseOf($instructor, 'Cash desk');
        $other = $this->courseOf($this->user('instructor', 'Lina'), 'Service');

        $course->enrollments()->create(['user_id' => $sara->id, 'progress' => 100, 'completed_at' => now()]);
        $this->travel(1)->minutes();
        $course->enrollments()->create(['user_id' => $hadi->id, 'progress' => 40]);
        $other->enrollments()->create(['user_id' => $sara->id, 'progress' => 10]);

        $quiz = $course->quizzes()->create(['title' => 'Test', 'pass_mark' => 70]);
        foreach ([80, 91] as $score) {
            $quiz->attempts()->create(['user_id' => $sara->id, 'status' => 'graded', 'score' => $score, 'passed' => true]);
        }
        $quiz->attempts()->create(['user_id' => $hadi->id, 'status' => 'needs_grading']);
        $other->quizzes()->create(['title' => 'Other', 'pass_mark' => 70])->attempts()
            ->create(['user_id' => $sara->id, 'status' => 'graded', 'score' => 5]);

        Sanctum::actingAs($instructor, ['access']);
        $this->getJson('/api/instructor/students')->assertOk()->assertJsonCount(2)
            ->assertJsonPath('0.name', 'Hadi')->assertJsonPath('0.average_score', null)->assertJsonPath('0.progress', 40)
            ->assertJsonPath('1.name', 'Sara')->assertJsonPath('1.average_score', 86)->assertJsonPath('1.course', 'Cash desk');
    }

    public function test_the_details_show_only_the_courses_of_this_instructor(): void
    {
        $instructor = $this->user('instructor', 'Omar');
        $otherInstructor = $this->user('instructor', 'Lina');
        $sara = $this->user('student', 'Sara');
        $hadi = $this->user('student', 'Hadi');
        $course = $this->courseOf($instructor, 'Cash desk');
        $other = $this->courseOf($otherInstructor, 'Service');

        $first = $course->lessons()->create(['title' => 'One', 'type' => 'reading', 'position' => 1]);
        $course->lessons()->create(['title' => 'Two', 'type' => 'reading', 'position' => 2]);
        $course->enrollments()->create(['user_id' => $sara->id, 'progress' => 50, 'completed_lessons' => [$first->id => '2026-12-01']]);
        $other->enrollments()->create(['user_id' => $sara->id]);
        $other->enrollments()->create(['user_id' => $hadi->id]);
        $quiz = $course->quizzes()->create(['title' => 'Test', 'pass_mark' => 70]);
        $quiz->attempts()->create(['user_id' => $sara->id, 'status' => 'graded', 'score' => 80, 'passed' => true]);
        $quiz->attempts()->create(['user_id' => $hadi->id, 'status' => 'graded', 'score' => 10]);

        Sanctum::actingAs($instructor, ['access']);
        $this->getJson("/api/instructor/students/{$sara->id}")->assertOk()
            ->assertJsonPath('name', 'Sara')->assertJsonCount(1, 'courses')
            ->assertJsonPath('courses.0.lessons.0.is_done', true)->assertJsonPath('courses.0.lessons.1.is_done', false)
            ->assertJsonCount(1, 'courses.0.attempts')->assertJsonPath('courses.0.attempts.0.score', 80);
        $this->getJson("/api/instructor/students/{$hadi->id}")->assertNotFound();
        $this->getJson("/api/instructor/students/{$otherInstructor->id}")->assertNotFound();
    }

    public function test_only_instructors_can_open_it(): void
    {
        $this->getJson('/api/instructor/students')->assertUnauthorized();
        foreach (['student', 'admin'] as $role) {
            Sanctum::actingAs($this->user($role, 'X'), ['access']);
            $this->getJson('/api/instructor/students')->assertForbidden();
            $this->getJson('/api/instructor/students/1')->assertForbidden();
        }
    }
}
