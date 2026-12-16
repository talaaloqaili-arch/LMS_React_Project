<?php

namespace Database\Seeders;

use App\Models\Course;
use App\Models\Enrollment;
use App\Models\User;
use Illuminate\Database\Seeder;

class EnrollmentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Remove the comments to add data
        // Enrollment::create([
        //     'user_id' => User::where('role', 'student')->value('id'),
        //     'course_id' => Course::value('id'),
        //     'progress' => 0,
        // ]);
    }
}
