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
        Schema::create('questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('quiz_id')->constrained()->cascadeOnDelete();
            // scenario = open question about a customer situation, graded by the instructor
            $table->enum('type', ['mcq', 'true_false', 'scenario']);
            $table->text('text');
            $table->json('options')->nullable();
            $table->unsignedTinyInteger('correct_option')->nullable(); // index inside options
            $table->text('model_answer')->nullable(); // explanation, or the ideal scenario answer
            $table->unsignedTinyInteger('points')->default(1);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('questions');
    }
};
