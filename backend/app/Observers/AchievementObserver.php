<?php

namespace App\Observers;

use App\Models\Enrollment;
use App\Models\QuizAttempt;
use App\Services\AchievementService;
use Illuminate\Contracts\Events\ShouldHandleEventsAfterCommit;

class AchievementObserver implements ShouldHandleEventsAfterCommit
{
    public function __construct(private AchievementService $achievements) {}

    public function saved(Enrollment|QuizAttempt $record): void
    {
        if ($record instanceof Enrollment && ! $record->progress && empty($record->completed_lessons)) {
            return;
        }

        $this->achievements->sync($record->user_id);
    }
}
