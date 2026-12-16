<?php

namespace App\Services;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;

final readonly class ReportPeriod
{
    private CarbonImmutable $start;

    private CarbonImmutable $end;

    public function __construct(string $from, string $to)
    {
        $this->start = CarbonImmutable::parse($from, 'UTC')->startOfDay();
        $this->end = CarbonImmutable::parse($to, 'UTC')->startOfDay()->addDay();
    }

    public function apply(Builder $query, string $timestamp): Builder
    {
        return $query->where($timestamp, '>=', $this->start)->where($timestamp, '<', $this->end);
    }
}
