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
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->string('password');
            $table->enum('role', ['student', 'instructor', 'admin'])->default('student');
            // Instructors start as "pending" until an admin approves them
            $table->enum('status', ['active', 'pending', 'rejected', 'blocked'])->default('active');
            $table->string('headline')->nullable();
            $table->text('bio')->nullable();
            $table->unsignedInteger('points')->default(0);
            $table->json('badges')->nullable(); // {"first_shift": "date"}
            $table->timestamps();

            $table->index(['role', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('users');
    }
};
