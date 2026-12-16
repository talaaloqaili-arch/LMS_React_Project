<?php

namespace Database\Seeders;

use App\Models\BoardPost;
use App\Models\Course;
use App\Models\User;
use Illuminate\Database\Seeder;

class BoardPostSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Remove the comments to add data
        // BoardPost::create([
        //     'course_id' => Course::value('id'),
        //     'user_id' => User::where('role', 'student')->value('id'),
        //     'body' => 'What do I do if the float is wrong?',
        // ]);
    }
}
