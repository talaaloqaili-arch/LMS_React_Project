<?php

namespace Tests\Feature;

use App\Models\Course;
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
        $mine = Course::create(['title' => 'Mine', 'summary' => 'x', 'description' => 'x', 'category' => 'pos']);

        $this->seed(DemoDataSeeder::class);
        $first = $this->snapshot();
        $this->seed(DemoDataSeeder::class);

        $this->assertSame($first, $this->snapshot());
        $this->assertModelExists($mine);
        $this->assertSame(13, Course::whereKeyNot($mine->id)->count());
        $this->assertSame(0, QuizAttempt::where('status', 'graded')->whereNull('score')->count());
        $this->assertSame(['admin', 'student'], User::distinct()->orderBy('role')->pluck('role')->all());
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
