<?php

namespace Database\Seeders;

use App\Models\Course;
use App\Models\Quiz;
use Illuminate\Database\Seeder;

class QuizSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Remove the comments to add data
        // Quiz::create([
        //     'course_id' => Course::value('id'),
        //     'title' => 'Cash desk check',
        //     'pass_mark' => 70,
        // ]);
    }
}
