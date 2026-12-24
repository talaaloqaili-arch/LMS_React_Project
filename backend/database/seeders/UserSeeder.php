<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::factory()->create(['name' => 'Admin', 'email' => 'admin@lms.test', 'role' => 'admin']);
        User::factory()->create(['name' => 'Employee', 'email' => 'student@lms.test', 'role' => 'student']);
    }
}
