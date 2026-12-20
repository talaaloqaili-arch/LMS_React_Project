<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class Course extends Model
{
    use HasFactory;

    public const LEVELS = ['beginner', 'intermediate', 'advanced'];

    protected $fillable = [
        'instructor_id',
        'title',
        'summary',
        'description',
        'category',
        'level',
        'price',
        'thumbnail',
        'is_published',
        'slug',
        'currency',
        'is_featured',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'float',
            'is_published' => 'boolean',
            'is_featured' => 'boolean',
        ];
    }

    protected static function booted(): void
    {
        static::saving(function (Course $course): void {
            if ($course->isDirty('category') && filled($course->category)) {
                Category::firstOrCreate(
                    ['slug' => $course->category],
                    ['name' => Str::headline($course->category)],
                );
            }
        });
    }

    // The price in fils (1 dinar = 1000 fils), so 12.50 JOD is 12500
    public function priceInFils(): int
    {
        return (int) round($this->price * 100) * 10;
    }

    #[Scope]
    protected function published(Builder $query): void
    {
        $query->where('is_published', true);
    }

    public function catalogCategory(): BelongsTo
    {
        return $this->belongsTo(Category::class, 'category', 'slug');
    }

    public function instructor()
    {
        return $this->belongsTo(User::class, 'instructor_id');
    }

    public function lessons()
    {
        return $this->hasMany(Lesson::class)->orderBy('position');
    }

    public function quizzes()
    {
        return $this->hasMany(Quiz::class);
    }

    public function enrollments()
    {
        return $this->hasMany(Enrollment::class);
    }

    public function students()
    {
        return $this->belongsToMany(User::class, 'enrollments')
            ->withPivot('progress', 'completed_at')
            ->withTimestamps();
    }

    public function reviews()
    {
        return $this->hasMany(Review::class);
    }

    public function boardPosts()
    {
        return $this->hasMany(BoardPost::class);
    }
}
