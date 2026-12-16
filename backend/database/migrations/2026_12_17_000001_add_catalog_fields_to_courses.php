<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table): void {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->timestamps();
        });

        Schema::table('courses', function (Blueprint $table): void {
            $table->string('slug')->nullable()->unique();
            $table->char('currency', 3)->default('USD');
            $table->boolean('is_featured')->default(false);
            $table->index(['is_published', 'is_featured']);
        });

        $now = now();

        foreach (DB::table('courses')->select('category')->distinct()->cursor() as $course) {
            if (filled($course->category)) {
                DB::table('categories')->insert([
                    'name' => Str::headline($course->category),
                    'slug' => $course->category,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        }
    }

    public function down(): void
    {
        Schema::table('courses', function (Blueprint $table): void {
            $table->dropIndex(['is_published', 'is_featured']);
            $table->dropUnique(['slug']);
            $table->dropColumn(['slug', 'currency', 'is_featured']);
        });

        Schema::dropIfExists('categories');
    }
};
