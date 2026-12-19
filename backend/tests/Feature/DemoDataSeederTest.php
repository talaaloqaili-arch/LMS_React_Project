<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\CourseCheckout;
use App\Models\Enrollment;
use App\Models\QuizAttempt;
use App\Models\User;
use Database\Seeders\DemoDataSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class DemoDataSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_gives_the_same_data_every_time_and_keeps_other_courses(): void
    {
        Storage::fake('public');
        $teacher = User::factory()->create(['role' => 'instructor']);
        $mine = Course::create(['instructor_id' => $teacher->id, 'title' => 'Mine', 'summary' => 'x', 'description' => 'x', 'category' => 'pos']);

        $this->seed(DemoDataSeeder::class);
        $first = $this->snapshot();
        $course = Course::firstWhere('title', 'Refunds and returns');
        CourseCheckout::create(['user_id' => $teacher->id, 'course_id' => $course->id, 'checkout_key' => fake()->uuid(), 'course_title' => 'x', 'amount_minor' => 1500]);
        $this->seed(DemoDataSeeder::class);

        $this->assertSame($first, $this->snapshot());
        $this->assertModelExists($mine);
        $this->assertSame(13, Course::whereKeyNot($mine->id)->count());
        $this->assertSame(0, QuizAttempt::where('status', 'graded')->whereNull('score')->count());
        Course::whereKeyNot($mine->id)->pluck('thumbnail')->each(fn ($path) => Storage::disk('public')->assertExists($path));
    }

    private function snapshot(): array
    {
        return [
            Course::orderBy('title')->pluck('title')->all(),
            QuizAttempt::orderBy('id')->pluck('score')->all(),
            Enrollment::orderBy('id')->pluck('progress')->all(),
            User::orderBy('email')->pluck('points')->all(),
        ];
    }
}
