<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Course;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class CatalogSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function (): void {
            $intro = Category::firstOrCreate(['slug' => 'retail-onboarding'], ['name' => 'Retail Onboarding']);
            $operations = Category::firstOrCreate(['slug' => 'store-operations'], ['name' => 'Store Operations']);
            $service = Category::firstOrCreate(['slug' => 'customer-service'], ['name' => 'Customer Service']);

            $sara = $this->instructor('Sara Haddad', 'sara.catalog@example.test');
            $omar = $this->instructor('Omar Khalil', 'omar.catalog@example.test');
            $lina = $this->instructor('Lina Mansour', 'lina.catalog@example.test');

            $courses = [
                ['Retail Onboarding Essentials', 'Practice shift routines and workplace conduct.', $intro, $sara, 'beginner', 0, true, true],
                ['POS and Checkout Basics', 'Build a cart and resolve simulated checkout scenarios.', $operations, $sara, 'beginner', 1500, true, true],
                ['Customer Service Fundamentals', 'Respond to customer requests and complaints.', $service, $omar, 'beginner', 0, true, true],
                ['Product Knowledge and Sales', 'Explain product features and recommend suitable alternatives.', $service, $omar, 'intermediate', 2000, true, false],
                ['Inventory and Store Operations', 'Identify stock discrepancies and practice escalation.', $operations, $sara, 'advanced', 2500, true, false],
                ['Returns Desk Practice', 'Practice reviewing a return request.', $service, $lina, 'intermediate', 0, false, true],
            ];

            foreach ($courses as [$title, $description, $category, $instructor, $level, $priceMinor, $published, $featured]) {
                Course::firstOrCreate(
                    ['slug' => Str::slug($title)],
                    [
                        'title' => $title,
                        'summary' => $description,
                        'description' => $description,
                        'category' => $category->slug,
                        'instructor_id' => $instructor->id,
                        'level' => $level,
                        'price' => number_format($priceMinor / 100, 2, '.', ''),
                        'currency' => 'USD',
                        'is_published' => $published,
                        'is_featured' => $featured,
                    ],
                );
            }
        });
    }

    private function instructor(string $name, string $email): User
    {
        $instructor = User::firstOrNew(['email' => $email]);

        if (! $instructor->exists) {
            $instructor->forceFill([
                'name' => $name,
                'password' => Hash::make(Str::random(40)),
                'role' => 'instructor',
                'status' => 'active',
            ])->save();
        }

        return $instructor;
    }
}
