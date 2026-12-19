<?php

namespace App\Support;

// A list of more than 7 rows is shown 5 by 5. A shorter list stays in one page.
final class PageSize
{
    public static function for(int $total): int
    {
        return $total > 7 ? 5 : 7;
    }
}
