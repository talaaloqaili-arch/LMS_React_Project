<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BoardPost extends Model
{
    use HasFactory;

    protected $fillable = [
        'course_id',
        'user_id',
        'parent_id',
        'body',
    ];

    public function course()
    {
        return $this->belongsTo(Course::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // The question that this reply belongs to
    public function parent()
    {
        return $this->belongsTo(BoardPost::class, 'parent_id');
    }

    public function replies()
    {
        return $this->hasMany(BoardPost::class, 'parent_id');
    }
}
