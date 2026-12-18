<?php

use App\Models\User;
use App\Services\AchievementService;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('achievements:sync', function (AchievementService $achievements) {
    User::where('role', 'student')->select('id')->eachById(fn (User $user) => $achievements->sync($user->id));
    $this->info('Student achievements synced.');
})->purpose('Award missing badges for existing student activity');
