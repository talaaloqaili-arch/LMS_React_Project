<?php

namespace App\Services;

final class TrainingCategory
{
    public static function label(string $category): string
    {
        return match ($category) {
            'products' => 'Product knowledge',
            'pos' => 'Cashier & POS',
            'service' => 'Customer scenarios',
            default => $category,
        };
    }
}
