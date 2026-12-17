<?php

namespace Database\Seeders;

use App\Models\Course;
use App\Models\User;
use Illuminate\Database\Seeder;

// Demo data for the instructor pages. You can run it again, it does not repeat the data:
// php artisan db:seed --class=DemoStudentsSeeder
// Log in with instructor@lms.test and the password: password
class DemoStudentsSeeder extends Seeder
{
    // Name => [progress in the first course, score, progress in the second course, score]. null = not there
    private const STUDENTS = [
        'Sara Mansour' => [100, 95, 50, null],
        'Hadi Obeid' => [75, 67, null, null],
        'Dina Hijazi' => [100, 88, 100, 92],
        'Majd Awad' => [25, null, null, null],
        'Karam Suleiman' => [null, null, 75, 74],
        'Aya Kilani' => [0, null, 50, 81],
    ];

    public function run(): void
    {
        $instructor = $this->user('Omar Haddad', 'instructor@lms.test', 'instructor');
        $courses = [
            $this->course($instructor, 'Cash desk fundamentals', 'Open your till, take payments and close the shift.',
                'Count the opening float before the first customer. Say the total and the amount you received. Put the note in the drawer only after you give the change.'),
            $this->course($instructor, 'Calming an upset customer', 'Listen, name the problem, fix it and follow up.',
                'Let the customer finish. Say the problem back in your own words. Offer one clear solution and say when it will happen.'),
        ];

        foreach (self::STUDENTS as $name => $results) {
            $student = $this->user($name, strtolower(strtok($name, ' ')).'.demo@lms.test', 'student');

            foreach ($courses as $index => $course) {
                [$progress, $score] = array_slice($results, $index * 2, 2);

                if ($progress !== null) {
                    $this->join($student, $course, $progress, $score);
                }
            }
        }
    }

    private function user(string $name, string $email, string $role): User
    {
        $user = User::firstOrNew(['email' => $email]);

        if (! $user->exists) {
            $user->forceFill(['name' => $name, 'password' => 'password', 'role' => $role, 'status' => 'active'])->save();
        }

        return $user;
    }

    private function course(User $instructor, string $title, string $summary, string $content): Course
    {
        $course = $instructor->courses()->firstOrCreate(['title' => $title], [
            'summary' => $summary, 'description' => $summary, 'category' => 'customer-service',
            'level' => 'beginner', 'price' => 0, 'is_published' => true,
        ]);

        // 4 lessons, so every lesson is 25% of the progress
        foreach (['The main steps', 'Common mistakes', 'Busy hours', 'Practice'] as $index => $lesson) {
            $course->lessons()->firstOrCreate(['title' => $lesson], ['type' => 'reading', 'content' => $content, 'minutes' => 5, 'position' => $index + 1]);
        }

        $quiz = $course->quizzes()->firstOrCreate(['title' => $title.' test'], ['pass_mark' => 70]);
        $quiz->questions()->firstOrCreate(['type' => 'true_false'], [
            'text' => 'You can skip a step when there is a queue.', 'options' => ['True', 'False'], 'correct_option' => 1,
            'model_answer' => 'The steps protect you and the customer.', 'points' => 1,
        ]);
        $quiz->questions()->firstOrCreate(['type' => 'scenario'], [
            'text' => 'A customer says you gave the wrong change, and five people are waiting. What do you say and do?',
            'model_answer' => 'Stay calm, listen, count the change again in front of the customer, and call the supervisor if you do not agree.', 'points' => 5,
        ]);

        return $course;
    }

    private function join(User $student, Course $course, int $progress, ?int $score): void
    {
        $done = $course->lessons()->take(intdiv($progress, 25))->pluck('id');
        $course->enrollments()->updateOrCreate(['user_id' => $student->id], [
            'progress' => $progress,
            'completed_lessons' => $done->mapWithKeys(fn ($id) => [$id => now()->toDateString()])->all(),
            'completed_at' => $progress === 100 ? now() : null,
        ]);

        // A student in the middle of the course without a score waits for a grade
        if ($score === null && $progress < 25) {
            return;
        }

        $quiz = $course->quizzes()->first();
        [$choice, $scenario] = [$quiz->questions()->where('type', 'true_false')->first(), $quiz->questions()->where('type', 'scenario')->first()];

        $quiz->attempts()->firstOrCreate(['user_id' => $student->id], [
            'status' => $score === null ? 'needs_grading' : 'graded',
            'score' => $score,
            'passed' => $score !== null && $score >= $quiz->pass_mark,
            'answers' => [
                ['question_id' => $choice->id, 'selected_option' => 1, 'points' => 1],
                [
                    'question_id' => $scenario->id,
                    'text_answer' => 'I say sorry and listen. Then I count the change again with the customer and ask my supervisor to help with the queue.',
                    'points' => $score === null ? null : round($score / 20, 1),
                ],
            ],
        ]);
    }
}
