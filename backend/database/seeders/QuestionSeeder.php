<?php

namespace Database\Seeders;

use App\Models\Question;
use App\Models\Quiz;
use Illuminate\Database\Seeder;

class QuestionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Remove the comments to add data
        // Question::create([
        //     'quiz_id' => Quiz::value('id'),
        //     'type' => 'mcq', // mcq, true_false, scenario
        //     'text' => 'When do you put the note inside the drawer?',
        //     'options' => ['As soon as you receive it', 'After you give the change'],
        //     'correct_option' => 1, // index inside options, starts from 0
        //     'model_answer' => 'It protects you if there is a disagreement.',
        //     'points' => 1,
        // ]);
    }
}
