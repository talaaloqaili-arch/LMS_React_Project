<?php

namespace Database\Seeders;

use App\Models\Question;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\User;
use Illuminate\Database\Seeder;

class QuizAttemptSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Remove the comments to add data
        // QuizAttempt::create([
        //     'quiz_id' => Quiz::value('id'),
        //     'user_id' => User::where('role', 'student')->value('id'),
        //     'status' => 'graded', // needs_grading, graded
        //     'score' => 100,
        //     'passed' => true,
        //     'answers' => [
        //         ['question_id' => Question::value('id'), 'selected_option' => 1, 'points' => 1],
        //     ],
        // ]);
    }
}
