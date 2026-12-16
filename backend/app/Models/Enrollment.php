<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Enrollment extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'course_id',
        'progress',
        'completed_lessons',
        'completed_at',
        'amount',
        'stripe_session_id',
        'paid_at',
    ];

    protected function casts(): array
    {
        return [
            'completed_lessons' => 'array',
            'completed_at' => 'datetime',
            'amount' => 'float',
            'paid_at' => 'datetime',
        ];
    }

    public function scopePaid(Builder $query): void
    {
        $query->whereNotNull('paid_at')->where('amount', '>', 0);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function course()
    {
        return $this->belongsTo(Course::class);
    }
}
