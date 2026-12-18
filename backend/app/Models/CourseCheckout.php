<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CourseCheckout extends Model
{
    protected $fillable = [
        'user_id',
        'course_id',
        'checkout_key',
        'stripe_session_id',
        'course_title',
        'amount_minor',
    ];

    protected function casts(): array
    {
        return ['amount_minor' => 'integer'];
    }
}
