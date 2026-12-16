<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
// use Laravel\Sanctum\HasApiTokens; // remove the comment after: php artisan install:api

class User extends Authenticatable
{
    use HasFactory, Notifiable;
    // use HasApiTokens;

    // role, status, points and badges are not here on purpose:
    // set them in the controller, so a user cannot send "role = admin" in the request
    protected $fillable = [
        'name',
        'email',
        'password',
        'headline',
        'bio',
    ];

    protected $hidden = [
        'password',
    ];

    protected function casts(): array
    {
        return [
            'password' => 'hashed',
            'badges' => 'array',
        ];
    }

    // Instructor: the courses he teaches
    public function courses()
    {
        return $this->hasMany(Course::class, 'instructor_id');
    }

    // Instructor: the reviews that students wrote about him
    public function instructorReviews()
    {
        return $this->hasMany(Review::class, 'instructor_id');
    }

    // Student: his enrollments (progress and payment)
    public function enrollments()
    {
        return $this->hasMany(Enrollment::class);
    }

    // Student: the courses he joined
    public function enrolledCourses()
    {
        return $this->belongsToMany(Course::class, 'enrollments')
            ->withPivot('progress', 'completed_at')
            ->withTimestamps();
    }

    public function quizAttempts()
    {
        return $this->hasMany(QuizAttempt::class);
    }

    // The reviews that this user wrote
    public function reviews()
    {
        return $this->hasMany(Review::class);
    }

    public function boardPosts()
    {
        return $this->hasMany(BoardPost::class);
    }
}
