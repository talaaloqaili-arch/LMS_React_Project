<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Course;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\User;
use App\Services\AchievementService;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

// The same demo data for the whole team. Run it again at any time to go back to the start:
// php artisan db:seed --class=DemoDataSeeder
//
// It deletes the demo courses and creates them again. Other accounts and other courses do not change.
// The password of every demo account is: password
class DemoDataSeeder extends Seeder
{
    private const CATEGORIES = ['products' => 'Product knowledge', 'pos' => 'Cashier & POS', 'service' => 'Customer service'];

    // key => [name, how strong the student is (0 - 100), finished lessons in each course]
    // One sign for each course, in the order of demo/courses.php. "-" = did not join
    private const STUDENTS = [
        'sara' => ['Sara Mansour', 92, '4-4-----4-2-'],
        'hadi' => ['Hadi Obeid', 62, '3--1--------'],
        'dina' => ['Dina Hijazi', 95, '444----44---'],
        'majd' => ['Majd Awad', 70, '14---2------'],
        'karam' => ['Karam Suleiman', 75, '-4------34--'],
        'aya' => ['Aya Kilani', 85, '0--4-4--4---'],
        'rama' => ['Rama Qasem', 80, '2---4-3-----'],
        'noor' => ['Noor Zaidan', 90, '4--4--4--3-4'],
        'tariq' => ['Tariq Nasser', 78, '4-----4----3'],
        'lana' => ['Lana Darwish', 72, '-3--4-----4-'],
        'omarf' => ['Omar Farah', 82, '--4----41---'],
        'yara' => ['Yara Khoury', 68, '---4----4-3-'],
        'zain' => ['Zain Abbas', 60, '---3------4-'],
        'hala' => ['Hala Odeh', 88, '-----4---4--'],
        'layan' => ['Layan Issa', 50, '0--0--------'],
        'rami' => ['Rami Daoud', 40, '1-----------'],
    ];

    // The accounts of the old demo (instructors and people who asked to teach). The website has no instructors now.
    private const OLD_ACCOUNTS = [
        'instructor@lms.test', 'lina.demo@lms.test', 'yousef.demo@lms.test', 'rana.demo@lms.test',
        'basel.demo@lms.test', 'huda.demo@lms.test', 'fadi.demo@lms.test',
        'sara.catalog@example.test', 'omar.catalog@example.test', 'lina.catalog@example.test',
    ];

    public function run(): void
    {
        $this->copyCovers();

        DB::transaction(function (): void {
            $admin = $this->user('Admin', 'admin@lms.test', 'admin', 200);
            $this->user('New Employee', 'student@lms.test', 'student', 0);

            $courses = require __DIR__.'/demo/courses.php';
            $this->deleteOldDemo($courses);

            foreach (self::CATEGORIES as $slug => $name) {
                Category::updateOrCreate(['slug' => $slug], ['name' => $name]);
            }

            $students = [];
            foreach (self::STUDENTS as $key => [$name]) {
                $students[$key] = $this->user($name, $key.'.demo@lms.test', 'student', 1, [
                    'status' => $key === 'rami' ? 'blocked' : 'active', 'points' => 0, 'badges' => null,
                ]);
            }

            foreach ($courses as $index => $data) {
                $this->course($index, $data, $admin, $students);
            }

            foreach ($students as $student) {
                $this->finishStudent($student);
            }

            // The old demo used other names for the training areas
            Category::whereIn('slug', ['retail-onboarding', 'store-operations', 'customer-service'])
                ->whereNotIn('slug', Course::select('category'))->delete();
        });
    }

    // The images live in the project, so everybody gets them with git pull
    private function copyCovers(): void
    {
        foreach (glob(__DIR__.'/demo/covers/*.webp') as $file) {
            Storage::disk('public')->put('courses/demo/'.basename($file), file_get_contents($file));
        }

        // The browser reads the images from public/storage
        if (! app()->runningUnitTests() && ! file_exists(public_path('storage'))) {
            Artisan::call('storage:link');
        }
    }

    private function deleteOldDemo(array $courses): void
    {
        Course::whereIn('slug', array_map(fn (array $course) => Str::slug($course['title']), $courses))->delete();
        Course::whereIn('slug', ['retail-onboarding-essentials', 'pos-and-checkout-basics', 'customer-service-fundamentals',
            'product-knowledge-and-sales', 'inventory-and-store-operations', 'returns-desk-practice'])->delete();
        User::whereIn('email', self::OLD_ACCOUNTS)->delete();
    }

    private function course(int $index, array $data, User $admin, array $students): void
    {
        $created = now()->subDays(175 - $index);
        $course = $this->save(new Course, [
            'title' => $data['title'], 'slug' => Str::slug($data['title']),
            'summary' => $data['summary'], 'description' => $data['description'], 'category' => $data['category'],
            'level' => $data['level'], 'thumbnail' => 'courses/demo/'.$data['cover'].'.webp',
            'is_published' => $data['published'] ?? true, 'is_featured' => $data['featured'],
        ], $created);

        foreach ($data['lessons'] as $position => [$title, $minutes, $content, $video]) {
            $course->lessons()->create([
                'title' => $title, 'type' => $video ? 'video' : 'reading', 'video_url' => $video,
                'content' => $content, 'minutes' => $minutes, 'position' => $position + 1,
            ]);
        }

        if ($data['questions'] === []) {
            return;
        }

        $quiz = $course->quizzes()->create(['title' => $data['title'].' test', 'pass_mark' => 70]);
        foreach ($data['questions'] as $question) {
            $this->question($quiz, $question);
        }

        foreach (self::STUDENTS as $key => [, $level, $progress]) {
            if (($progress[$index] ?? '-') !== '-') {
                $this->enroll($course, $quiz, $students[$key], $level, (int) $progress[$index], end($data['questions'])[3]);
            }
        }

        foreach ($data['board'] as $number => [$student, $body, $answer]) {
            $asked = now()->subDays(2 + $number * 6)->subHours($index);
            $post = $this->save($course->boardPosts()->make(), ['user_id' => $students[$student]->id, 'body' => $body], $asked);
            $this->save($course->boardPosts()->make(), ['user_id' => $admin->id, 'parent_id' => $post->id, 'body' => $answer], $asked->copy()->addHours(3));
        }
    }

    private function question(Quiz $quiz, array $question): void
    {
        [$type, $text] = $question;

        $quiz->questions()->create(['type' => $type, 'text' => $text] + match ($type) {
            'mcq' => ['options' => $question[2], 'correct_option' => $question[3], 'model_answer' => $question[4], 'points' => 2],
            'true_false' => ['options' => ['True', 'False'], 'correct_option' => $question[2] ? 0 : 1, 'model_answer' => $question[3], 'points' => 1],
            'scenario' => ['model_answer' => $question[2], 'points' => 5],
        });
    }

    // A student joins a course, finishes some lessons and takes the test
    private function enroll(Course $course, Quiz $quiz, User $student, int $level, int $finished, array $texts): void
    {
        $number = $this->number($student->email.$course->title);
        // Finished courses started in the last months, the others are new
        $joined = now()->subDays($finished === 4 ? 14 + $number % 140 : 2 + $finished * 3 + $number % 9)->startOfDay()->addHours(9 + $number % 10);
        $lessons = $course->lessons()->take($finished)->pluck('id');
        $last = $joined->copy()->addDays($finished * 2);

        $this->save($course->enrollments()->make(), [
            'user_id' => $student->id,
            'progress' => $finished * 25,
            'completed_lessons' => $lessons->mapWithKeys(fn ($id, $day) => [$id => $joined->copy()->addDays($day * 2)->toDateString()])->all(),
            'completed_at' => $finished === 4 ? $last : null,
        ], $joined, $last->min(now()));

        if ($finished < 3) {
            return;
        }

        // After 3 lessons the answer waits for the admin. After 4 it has a grade.
        $passed = $this->attempt($quiz, $student, $level, $finished === 4, $texts, $last->copy()->min(now()));
        if ($finished === 4 && ! $passed) {
            $this->attempt($quiz, $student, 95, true, $texts, $last->copy()->addDays(2));
        }
    }

    private function attempt(Quiz $quiz, User $student, int $level, bool $graded, array $texts, Carbon $date): bool
    {
        $questions = $quiz->questions()->orderBy('id')->get();
        $answers = $questions->map(function (Question $question) use ($student, $level, $graded, $texts) {
            if ($question->type === 'scenario') {
                [$text, $points, $feedback] = match (true) {
                    $level >= 80 => [$texts[0], 5, 'Excellent. You listened, you were clear, and you offered a solution.'],
                    $level >= 70 => [$texts[1], 3, 'Good start. Add the exact words that you say to the customer.'],
                    default => [$texts[2], 1, 'Read the lesson again and think about how the customer feels.'],
                };

                return ['question_id' => $question->id, 'text_answer' => $text] + ($graded ? ['points' => $points, 'feedback' => $feedback] : ['points' => null]);
            }

            $isCorrect = $this->number($student->email.$question->text) % 100 < $level;
            $choice = $isCorrect ? $question->correct_option : ($question->correct_option + 1) % count($question->options);

            return ['question_id' => $question->id, 'selected_option' => $choice, 'points' => $isCorrect ? $question->points : 0];
        });

        $score = $graded ? (int) round(100 * $answers->sum('points') / $questions->sum('points')) : null;
        $passed = $graded && $score >= $quiz->pass_mark;
        $this->save($quiz->attempts()->make(), [
            'user_id' => $student->id, 'status' => $graded ? 'graded' : 'needs_grading',
            'score' => $score, 'passed' => $passed, 'answers' => $answers->all(),
        ], $date);

        return $passed;
    }

    // Points, badges and the day the student joined the website
    private function finishStudent(User $student): void
    {
        app(AchievementService::class)->sync($student->id);
        $student->refresh();

        $completed = $student->enrollments()->whereNotNull('completed_at')->orderBy('completed_at')->pluck('completed_at');
        $dates = [
            'first_step' => $student->enrollments()->where('progress', '>', 0)->min('created_at'),
            'first_quiz' => $student->quizAttempts()->min('created_at'),
            'quiz_master' => $student->quizAttempts()->where('score', 100)->min('created_at'),
            'course_completed' => $completed->get(0),
            'learning_champion' => $completed->get(4),
        ];
        $badges = collect($student->badges ?? [])->map(fn ($date, $badge) => Carbon::parse($dates[$badge] ?? $date)->toIso8601String())->all();
        $joined = Carbon::parse($student->enrollments()->min('created_at'))->subDay();

        $this->save($student, ['badges' => $badges ?: null], $joined);
    }

    private function user(string $name, string $email, string $role, int $daysAgo, array $more = []): User
    {
        return $this->save(User::firstOrNew(['email' => $email]), [
            'name' => $name, 'password' => 'password', 'role' => $role, 'status' => 'active', 'email_verified_at' => now(), ...$more,
        ], now()->subDays($daysAgo));
    }

    // Saves a row with its own date, so the charts show more than one day
    private function save(Model $model, array $values, Carbon $created, ?Carbon $updated = null): Model
    {
        $model->timestamps = false;
        $model->forceFill([...$values, 'created_at' => $created, 'updated_at' => $updated ?? $created])->save();
        $model->timestamps = true;

        return $model;
    }

    // Always the same number for the same text, so every computer gets the same data
    private function number(string $text): int
    {
        return crc32($text);
    }
}
