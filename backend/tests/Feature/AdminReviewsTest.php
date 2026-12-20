<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Review;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminReviewsTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_admin_reads_and_deletes_reviews(): void
    {
        [$student, $instructor, $admin] = array_map(
            fn (string $role) => User::factory()->create(['role' => $role, 'status' => 'active']),
            ['student', 'instructor', 'admin'],
        );
        $course = Course::create(['instructor_id' => $instructor->id, 'title' => 'Refunds', 'summary' => 'x', 'description' => 'x', 'category' => 'service', 'is_published' => true]);
        $bad = Review::create(['user_id' => $student->id, 'course_id' => $course->id, 'rating' => 1, 'comment' => 'Bad words']);
        $good = Review::create(['user_id' => $student->id, 'instructor_id' => $instructor->id, 'rating' => 5]);

        Sanctum::actingAs($admin, ['access']);
        $this->getJson('/api/admin/reviews')->assertOk()->assertJsonCount(2, 'reviews');
        $this->getJson('/api/admin/reviews?about=course')->assertOk()->assertJsonCount(1, 'reviews')
            ->assertJsonPath('reviews.0.title', 'Refunds')->assertJsonPath('reviews.0.comment', 'Bad words');

        $this->deleteJson("/api/admin/reviews/{$bad->id}")->assertNoContent();
        $this->assertModelMissing($bad);
        $this->assertModelExists($good);
        $this->getJson("/api/v1/courses/{$course->id}/reviews")->assertJsonPath('data.count', 0)->assertJsonPath('data.average', null);
        $this->deleteJson("/api/admin/reviews/{$bad->id}")->assertNotFound();
    }

    public function test_only_the_admin_can_open_it(): void
    {
        $this->getJson('/api/admin/reviews')->assertUnauthorized();
        $student = User::factory()->create(['role' => 'student', 'status' => 'active']);
        $instructor = User::factory()->create(['role' => 'instructor', 'status' => 'active']);
        $review = Review::create(['user_id' => $student->id, 'instructor_id' => $instructor->id, 'rating' => 1]);

        foreach ([$student, $instructor] as $user) {
            Sanctum::actingAs($user, ['access']);
            $this->getJson('/api/admin/reviews')->assertForbidden();
            $this->deleteJson("/api/admin/reviews/{$review->id}")->assertForbidden();
        }
        $this->assertModelExists($review);
    }
}
