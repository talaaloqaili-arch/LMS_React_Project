<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // The order is important: a lesson needs a course, a test needs questions...
        // Every seeder is empty until you remove the comments inside it.
        $this->call([
            UserSeeder::class,
            CourseSeeder::class,
            LessonSeeder::class,
            EnrollmentSeeder::class,
            QuizSeeder::class,
            QuestionSeeder::class,
            QuizAttemptSeeder::class,
            BoardPostSeeder::class,
        ]);
    }
}
