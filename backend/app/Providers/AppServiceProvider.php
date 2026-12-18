<?php

namespace App\Providers;

use App\Models\Enrollment;
use App\Models\QuizAttempt;
use App\Observers\AchievementObserver;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Enrollment::observe(AchievementObserver::class);
        QuizAttempt::observe(AchievementObserver::class);

        ResetPassword::createUrlUsing(function (object $notifiable, string $token) {
            return rtrim(config('app.frontend_url'), '/').'/password-reset/'.rawurlencode($token)
                .'?'.http_build_query(['email' => $notifiable->getEmailForPasswordReset()]);
        });
    }
}
