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
                ['Retail Onboarding Essentials', 'Practice shift routines and workplace conduct.', $intro, $sara, 'beginner', 0, Course::STATUS_PUBLISHED, true],
                ['POS and Checkout Basics', 'Build a cart and resolve simulated checkout scenarios.', $operations, $sara, 'beginner', 1500, Course::STATUS_PUBLISHED, true],
                ['Customer Service Fundamentals', 'Respond to customer requests and complaints.', $service, $omar, 'beginner', 0, Course::STATUS_PUBLISHED, true],
                ['Product Knowledge and Sales', 'Explain product features and recommend suitable alternatives.', $service, $omar, 'intermediate', 2000, Course::STATUS_PUBLISHED, false],
                ['Inventory and Store Operations', 'Identify stock discrepancies and practice escalation.', $operations, $sara, 'advanced', 2500, Course::STATUS_PUBLISHED, false],
                ['Returns Desk Practice', 'Practice reviewing a return request.', $service, $lina, 'intermediate', 0, Course::STATUS_DRAFT, true],
            ];

            foreach ($courses as [$title, $description, $category, $instructor, $level, $price, $status, $featured]) {
                Course::firstOrCreate(
                    ['slug' => Str::slug($title)],
                    [
                        'title' => $title,
                        'description' => $description,
                        'category_id' => $category->id,
                        'instructor_id' => $instructor->id,
                        'level' => $level,
                        'price_minor' => $price,
                        'currency' => 'USD',
                        'status' => $status,
                        'is_featured' => $featured,
                    ],
                );
            }
        });
    }

    private function instructor(string $name, string $email): User
    {
        return User::firstOrCreate(
            ['email' => $email],
            ['name' => $name, 'password' => Hash::make(Str::random(40))],
        );
    }
}
