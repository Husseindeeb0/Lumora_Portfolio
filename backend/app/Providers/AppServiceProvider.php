<?php

namespace App\Providers;

use App\Integrations\Images\Storage\IImageStorage;
use App\Integrations\Images\Storage\ImageKitStorage;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // The one place that decides where images are stored. Switching provider changes only this line.
        $this->app->singleton(IImageStorage::class, ImageKitStorage::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // The rule every admin password must follow (Password::defaults() in validation).
        Password::defaults(fn () => Password::min(8)->max(255)->letters()->numbers());
    }
}
