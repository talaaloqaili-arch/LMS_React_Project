<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CatalogInstructorProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_active_instructor_profile_includes_only_published_courses(): void
    {
        $instructor = User::factory()->create([
            'role' => 'instructor',
            'status' => 'active',
            'headline' => 'Retail trainer',
            'bio' => 'Helping teams build customer skills.',
        ]);
        $student = User::factory()->create();
        $publishedCourse = $instructor->courses()->create([
            'title' => 'Service basics',
            'summary' => 'A course summary.',
            'description' => 'Published course description.',
            'category' => 'service',
            'is_published' => true,
        ]);
        $instructor->courses()->create([
            'title' => 'Draft course',
            'summary' => 'A draft summary.',
            'description' => 'Draft course description.',
            'category' => 'service',
            'is_published' => false,
        ]);
        $publishedCourse->enrollments()->create(['user_id' => $student->id]);
        $instructor->instructorReviews()->create([
            'user_id' => $student->id,
            'rating' => 5,
            'comment' => 'Clear and helpful.',
        ]);

        $this->getJson("/api/v1/instructors/{$instructor->id}")
            ->assertOk()
            ->assertJsonPath('data.instructor.headline', 'Retail trainer')
            ->assertJsonPath('data.instructor.courses_count', 1)
            ->assertJsonPath('data.instructor.students_count', 1)
            ->assertJsonPath('data.instructor.rating', 5)
            ->assertJsonPath('data.courses.0.title', 'Service basics')
            ->assertJsonPath('data.reviews.0.comment', 'Clear and helpful.')
            ->assertJsonCount(1, 'data.courses');
    }

    public function test_public_profile_does_not_expose_a_pending_instructor(): void
    {
        $instructor = User::factory()->create([
            'role' => 'instructor',
            'status' => 'pending',
        ]);

        $this->getJson("/api/v1/instructors/{$instructor->id}")->assertNotFound();
    }
}
