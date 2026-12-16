<?php

namespace Database\Seeders;

use App\Models\Course;
use App\Models\Review;
use App\Models\User;
use Illuminate\Database\Seeder;

class ReviewSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Remove the comments to add data
        // Review::create([
        //     'user_id' => User::where('role', 'student')->value('id'),
        //     'course_id' => Course::value('id'), // or instructor_id to review an instructor
        //     'rating' => 5,
        //     'comment' => 'Clear steps.',
        // ]);
    }
}
