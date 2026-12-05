<?php

namespace App\Providers;

use App\Integrations\Images\ImageStorage;
use App\Integrations\Images\LocalImageStorage;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // The one place that decides where images are stored. ImageKit will replace this line.
        $this->app->singleton(ImageStorage::class, LocalImageStorage::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Used by the login route as 'throttle:login'.
        RateLimiter::for('login', function (Request $request) {
            return Limit::perMinute(config('auth.login_throttle.ip_limit_per_minute'))->by($request->ip());
        });

        // The rule every admin password must follow (Password::defaults() in validation).
        Password::defaults(fn () => Password::min(8)->max(255)->letters()->numbers());
    }
}
