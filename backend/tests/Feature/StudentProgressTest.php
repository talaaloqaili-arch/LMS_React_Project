<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Tests\TestCase;

class StudentProgressTest extends TestCase
{
    use RefreshDatabase;

    private const PROGRESS = '/api/v1/student/progress';

    private const BADGES = '/api/v1/student/achievements';

    private User $student;

    private User $teacher;

    protected function setUp(): void
    {
        parent::setUp();
        $this->student = User::factory()->create(['role' => 'student']);
        $this->teacher = User::factory()->create(['role' => 'instructor']);
    }

    private function login(User $user, string $ability = 'access'): void
    {
        Auth::forgetGuards();
        $this->withToken($user->createToken('test', [$ability])->plainTextToken);
    }

    private function course(int $progress = 0, bool $published = true): Course
    {
        $course = $this->teacher->courses()->create([
            'title' => 'Training', 'summary' => 'Summary', 'description' => 'Description',
            'category' => 'Service', 'is_published' => $published,
        ]);
        $course->enrollments()->create(['user_id' => $this->student->id, 'progress' => $progress]);

        return $course;
    }

    public function test_only_active_students_with_access_can_read_their_data(): void
    {
        foreach ([self::PROGRESS, self::BADGES] as $path) {
            $this->getJson($path)->assertUnauthorized();
        }
        foreach ([$this->teacher, User::factory()->create(['role' => 'student', 'status' => 'blocked']), $this->student] as $user) {
            $this->login($user, $user->is($this->student) ? 'refresh' : 'access');
            $this->getJson(self::PROGRESS)->assertForbidden();
            $this->getJson(self::BADGES)->assertForbidden();
        }
    }

    public function test_new_student_sees_empty_progress_and_locked_badges(): void
    {
        $this->login($this->student);
        $this->getJson(self::PROGRESS)->assertOk()->assertJsonPath('data.courses', [])
            ->assertJsonPath('data.summary.overall_progress', 0)->assertJsonPath('data.quizzes.average_score', null);
        $this->getJson(self::BADGES)->assertOk()->assertJsonPath('data.points', 0)
            ->assertJsonCount(5, 'data.badges')->assertJsonPath('data.badges.0.earned_at', null);
    }

    public function test_progress_is_personal_and_excludes_unpublished_courses_and_pending_scores(): void
    {
        $course = $this->course(100);
        $this->course(50);
        $this->course();
        $this->course(100, false);
        $quiz = $course->quizzes()->create(['title' => 'Quiz', 'pass_mark' => 70]);
        foreach ([90, 70, null] as $score) {
            $quiz->attempts()->create(['user_id' => $this->student->id, 'status' => $score === null ? 'needs_grading' : 'graded', 'score' => $score]);
        }
        $other = User::factory()->create(['role' => 'student']);
        $quiz->attempts()->create(['user_id' => $other->id, 'status' => 'graded', 'score' => 100]);
        $this->login($this->student);
        $this->getJson(self::PROGRESS)->assertOk()->assertJsonCount(3, 'data.courses')
            ->assertJsonPath('data.summary.total', 3)->assertJsonPath('data.summary.in_progress', 1)
            ->assertJsonPath('data.summary.completed', 1)->assertJsonPath('data.summary.not_started', 1)
            ->assertJsonPath('data.summary.overall_progress', 50)->assertJsonPath('data.quizzes.average_score', 80)
            ->assertJsonPath('data.quizzes.pending', 1)->assertJsonPath('data.quizzes.attempts', 3);
        $this->getJson(self::BADGES)->assertJsonPath('data.points', 130);
    }

    public function test_repeated_lesson_completion_does_not_repeat_rewards(): void
    {
        $course = $this->course();
        $lesson = $course->lessons()->create(['type' => 'reading', 'title' => 'Lesson']);
        $this->login($this->student);
        $url = "/api/v1/courses/{$course->id}/lessons/{$lesson->id}/progress";
        $this->putJson($url)->assertOk();
        $this->assertSame(110, $this->student->refresh()->points);
        $earned = $this->student->badges;
        $this->travel(2)->days();
        $this->putJson($url)->assertOk();
        $this->assertSame(110, $this->student->refresh()->points);
        $this->assertSame($earned, $this->student->badges);
    }

    public function test_instructor_grading_unlocks_perfect_score_once(): void
    {
        $quiz = $this->course()->quizzes()->create(['title' => 'Test', 'pass_mark' => 70]);
        $question = $quiz->questions()->create(['type' => 'scenario', 'text' => 'Explain', 'points' => 5]);
        $this->login($this->student);
        $attempt = $this->postJson("/api/v1/quizzes/{$quiz->id}/submit", [
            'answers' => [['question_id' => $question->id, 'text_answer' => 'Example']],
        ])->assertCreated()->json('data.id');
        $this->assertSame(20, $this->student->refresh()->points);
        $this->login($this->teacher);
        $this->postJson("/api/instructor/grading/$attempt", ['grades' => [['question_id' => $question->id, 'points' => 5]]])->assertOk();
        $this->assertSame(70, $this->student->refresh()->points);
        $quiz->attempts()->create(['user_id' => $this->student->id, 'score' => 100, 'status' => 'graded']);
        $this->assertSame(70, $this->student->refresh()->points);
    }

    public function test_backfill_preserves_existing_points_and_badges_and_is_repeatable(): void
    {
        $this->student->forceFill(['points' => 7, 'badges' => ['legacy' => '2025-01-01']])->save();
        for ($i = 0; $i < 5; $i++) {
            $this->course()->enrollments()->update(['progress' => 100]);
        }
        $this->artisan('achievements:sync')->assertSuccessful();
        $this->artisan('achievements:sync')->assertSuccessful();
        $this->assertSame(617, $this->student->refresh()->points);
        $this->assertSame('2025-01-01', $this->student->badges['legacy']);
        $this->assertArrayHasKey('learning_champion',$this->student->badges);
    }
}
