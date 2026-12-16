<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CatalogInstructorResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->instructor->id,
            'name' => $this->instructor->name,
            'published_courses_count' => (int) $this->published_courses_count,
        ];
    }
}
