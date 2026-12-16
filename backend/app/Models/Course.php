<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'instructor_id', 'category_id', 'title', 'slug', 'description', 'level',
    'price_minor', 'currency', 'status', 'thumbnail_path', 'is_featured',
])]
class Course extends Model
{
    public const LEVELS = ['beginner', 'intermediate', 'advanced'];

    public const STATUS_DRAFT = 'draft';

    public const STATUS_PUBLISHED = 'published';

    #[Scope]
    protected function published(Builder $query): void
    {
        $query->where('status', self::STATUS_PUBLISHED);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function instructor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'instructor_id');
    }

    protected function casts(): array
    {
        return [
            'price_minor' => 'integer',
            'is_featured' => 'boolean',
        ];
    }
}
