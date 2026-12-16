<?php

namespace Database\Seeders;

use App\Models\Course;
use App\Models\Lesson;
use Illuminate\Database\Seeder;

class LessonSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Remove the comments to add data
        // Lesson::create([
        //     'course_id' => Course::value('id'),
        //     'title' => 'Taking a cash payment',
        //     'type' => 'reading', // video, reading
        //     'content' => 'Say the total and the amount you received.',
        //     'minutes' => 6,
        //     'position' => 1,
        // ]);
    }
}
