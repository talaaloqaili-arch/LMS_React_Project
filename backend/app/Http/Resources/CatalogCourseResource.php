<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

class CatalogCourseResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug ?? "course-{$this->id}",
            'description' => $this->description,
            'level' => $this->level,
            'thumbnail_path' => $this->thumbnail,
            'is_featured' => $this->is_featured,
            'category' => [
                'id' => $this->catalogCategory?->id,
                'name' => $this->catalogCategory?->name ?? Str::headline($this->category),
                'slug' => $this->category,
            ],
        ];
    }
}
