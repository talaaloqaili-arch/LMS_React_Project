<?php

namespace Database\Seeders;

use App\Models\Course;
use App\Models\User;
use Illuminate\Database\Seeder;

class CourseSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Remove the comments to add data
        // Course::create([
        //     'instructor_id' => User::where('role', 'instructor')->value('id'),
        //     'title' => 'Cash desk fundamentals',
        //     'summary' => 'Open your till, take payments and close the shift.',
        //     'description' => 'Your first days at the cash desk, step by step.',
        //     'category' => 'pos', // products, pos, service
        //     'level' => 'beginner', // beginner, intermediate, advanced
        //     'price' => 0,
        //     'is_published' => true,
        // ]);
    }
}
