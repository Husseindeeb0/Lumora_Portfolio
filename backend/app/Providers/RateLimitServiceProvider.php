<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

/**
 * Every named rate limiter of the application, in one place. The numbers come from config/rate_limits.php
 * (and so from .env). Laravel keeps the counters in the cache (CACHE_STORE).
 *
 * A route uses a limiter with the 'throttle:<name>' middleware; code can use it through
 * RateLimiter::limiter('<name>'), as ImageService does.
 */
class RateLimitServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        // Login requests per IP address, for any email. Used by the login route.
        RateLimiter::for('login', function (Request $request) {
            return Limit::perMinute(config('rate_limits.login.ip_limit_per_minute'))->by($request->ip());
        });

        // Images uploaded per admin, counted per image in all features together. Used by ImageService.
        RateLimiter::for('image-uploads', function (Request $request) {
            return Limit::perMinute(config('rate_limits.image_uploads.max_per_minute'))
                ->by($request->user()?->getAuthIdentifier() ?? $request->ip());
        });

        // Contact form messages per IP address. Used by the public inquiries route.
        RateLimiter::for('inquiries', function (Request $request) {
            return Limit::perHour(config('rate_limits.inquiries.max_per_hour'))->by($request->ip());
        });

        // Testimonials per IP address. Used by the testimonials store route.
        RateLimiter::for('testimonials', function (Request $request) {
            return Limit::perHour(config('rate_limits.testimonials.max_per_hour'))->by($request->ip());
        });
    }
}
