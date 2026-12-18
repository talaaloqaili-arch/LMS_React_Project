<?php

namespace Database\Seeders;

use App\Models\Course;
use App\Models\Review;
use App\Models\User;
use Illuminate\Database\Seeder;

// Demo reviews, questions and one premium course. Run it after DemoStudentsSeeder. You can run it again:
// php artisan db:seed --class=DemoCommunitySeeder
class DemoCommunitySeeder extends Seeder
{
    private const COURSE_REVIEWS = [
        'sara' => ['Cash desk fundamentals', 5, 'Short lessons and clear steps. I used them on my first shift.', 'Explains every step calmly.'],
        'dina' => ['Cash desk fundamentals', 5, 'The part about counting the float saved me on the first day.', 'Gives real examples from the store.'],
        'hadi' => ['Cash desk fundamentals', 4, 'Good examples. I want more about refunds.', 'Answers questions fast.'],
        'aya' => ['Calming an upset customer', 5, 'Now I know what to say when somebody is angry.', 'Friendly, and easy to follow.'],
        'karam' => ['Calming an upset customer', 4, 'Very close to what happens in the store.', 'Good feedback on my written answers.'],
    ];

    public function run(): void
    {
        $instructor = User::where('email', 'instructor@lms.test')->firstOrFail();

        $premium = $instructor->courses()->firstOrCreate(['title' => 'Refunds and returns'], [
            'summary' => 'Handle every return without losing the customer.',
            'description' => 'When to refund, when to exchange, and how to say no politely.',
            'category' => 'customer-service', 'level' => 'intermediate', 'price' => 15, 'is_published' => true,
        ]);
        foreach (['Check the receipt', 'Refund or exchange', 'Saying no politely'] as $index => $title) {
            $premium->lessons()->firstOrCreate(['title' => $title], [
                'type' => 'reading', 'minutes' => 5, 'position' => $index + 1,
                'content' => 'Ask for the receipt and check the date. Look at the product together with the customer. Explain the choice in one sentence, then do it.',
            ]);
        }
        $instructor->courses()->whereIn('title', ['Cash desk fundamentals', 'Calming an upset customer', 'Refunds and returns'])->update(['is_featured' => true]);

        foreach (self::COURSE_REVIEWS as $name => [$title, $rating, $comment, $aboutInstructor]) {
            $student = User::where('email', $name.'.demo@lms.test')->first();
            $course = Course::where('title', $title)->first();

            if ($student && $course) {
                Review::firstOrCreate(['user_id' => $student->id, 'course_id' => $course->id], ['rating' => $rating, 'comment' => $comment]);
                Review::firstOrCreate(['user_id' => $student->id, 'instructor_id' => $instructor->id], ['rating' => $rating, 'comment' => $aboutInstructor]);
            }
        }

        $this->question($instructor);
    }

    private function question(User $instructor): void
    {
        $course = $instructor->courses()->where('title', 'Cash desk fundamentals')->first();
        $student = User::where('email', 'hadi.demo@lms.test')->first();

        if (! $course || ! $student) {
            return;
        }

        $question = $course->boardPosts()->firstOrCreate(['user_id' => $student->id, 'parent_id' => null, 'body' => 'What do I do if the float is not correct in the morning?']);
        $question->replies()->firstOrCreate(['user_id' => $instructor->id, 'course_id' => $course->id, 'body' => 'Count it again with a colleague, write the difference down, and tell your supervisor before you open the till.']);
    }
}
