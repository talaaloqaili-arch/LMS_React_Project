<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('enrollments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('course_id')->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('progress')->default(0); // 0 - 100
            $table->json('completed_lessons')->nullable(); // {"lesson id": "date"}
            $table->timestamp('completed_at')->nullable();
            // Payment of a premium course. Empty for free courses.
            $table->decimal('amount', 8, 2)->nullable();
            $table->string('stripe_session_id')->nullable()->unique();
            $table->timestamp('paid_at')->nullable()->index();
            $table->timestamps();

            $table->unique(['user_id', 'course_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('enrollments');
    }
};
