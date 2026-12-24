<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// The company buys the system and the admin adds the courses.
// There are only two roles now: admin and employee (role "student"). Every course is free.
return new class extends Migration
{
    public function up(): void
    {
        // The answers of the old instructors on the Q&A board stay, with the name of the admin
        $admin = DB::table('users')->where('role', 'admin')->orderBy('id')->value('id');
        $instructors = DB::table('users')->where('role', 'instructor')->pluck('id');
        if ($admin && $instructors->isNotEmpty()) {
            DB::table('board_posts')->whereIn('user_id', $instructors)->update(['user_id' => $admin]);
        }

        Schema::dropIfExists('course_checkouts');
        Schema::dropIfExists('reviews');

        Schema::table('courses', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('instructor_id');
        });
        Schema::table('courses', function (Blueprint $table): void {
            $table->dropColumn(['price', 'currency']);
        });

        Schema::table('enrollments', function (Blueprint $table): void {
            $table->dropUnique(['stripe_session_id']);
            $table->dropIndex(['paid_at']);
        });
        Schema::table('enrollments', function (Blueprint $table): void {
            $table->dropColumn(['amount', 'stripe_session_id', 'paid_at']);
        });

        DB::table('users')->whereIn('id', $instructors)->delete();
        DB::table('users')->whereIn('status', ['pending', 'rejected'])->update(['status' => 'active']);

        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn(['headline', 'bio']);
        });
        Schema::table('users', function (Blueprint $table): void {
            $table->enum('role', ['student', 'admin'])->default('student')->change();
            $table->enum('status', ['active', 'blocked'])->default('active')->change();
        });
    }

    // Brings the columns back, empty. The deleted instructors, reviews and payments do not come back.
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->enum('role', ['student', 'instructor', 'admin'])->default('student')->change();
            $table->enum('status', ['active', 'pending', 'rejected', 'blocked'])->default('active')->change();
            $table->string('headline')->nullable();
            $table->text('bio')->nullable();
        });

        Schema::table('enrollments', function (Blueprint $table): void {
            $table->decimal('amount', 8, 2)->nullable();
            $table->string('stripe_session_id')->nullable()->unique();
            $table->timestamp('paid_at')->nullable()->index();
        });

        Schema::table('courses', function (Blueprint $table): void {
            $table->decimal('price', 8, 2)->default(0);
            $table->char('currency', 3)->default('JOD');
            $table->foreignId('instructor_id')->nullable()->constrained('users')->cascadeOnDelete();
        });

        Schema::create('reviews', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('course_id')->nullable()->constrained()->cascadeOnDelete();
            $table->foreignId('instructor_id')->nullable()->constrained('users')->cascadeOnDelete();
            $table->unsignedTinyInteger('rating');
            $table->text('comment')->nullable();
            $table->timestamps();
            $table->unique(['user_id', 'course_id']);
            $table->unique(['user_id', 'instructor_id']);
        });

        Schema::create('course_checkouts', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->restrictOnDelete();
            $table->foreignId('course_id')->constrained()->restrictOnDelete();
            $table->uuid('checkout_key')->unique();
            $table->string('stripe_session_id')->nullable()->unique();
            $table->string('course_title');
            $table->unsignedInteger('amount_minor');
            $table->timestamps();
            $table->unique(['user_id', 'course_id']);
        });
    }
};
