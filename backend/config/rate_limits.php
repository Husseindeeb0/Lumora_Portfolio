<?php

/*
|--------------------------------------------------------------------------
| Rate Limits
|--------------------------------------------------------------------------
|
| Every rate limit number in one place. The named limiters that use them
| are defined in App\Providers\RateLimitServiceProvider.
|
| login.max_attempts and login.lockout_seconds: failed logins allowed for
| one email from one IP address, and how long that pair stays locked.
| login.ip_limit_per_minute: login requests allowed from one IP address per
| minute for any email, against guessing across many accounts.
|
| image_uploads.max_per_minute: images one admin may upload per minute,
| in all features together.
| inquiries.max_per_hour: contact form messages one IP address may send per
| hour (the public form is spammed on the live site).
| testimonials.max_per_hour: testimonials one IP address may send per hour.
|
*/

return [

    'login' => [
        'max_attempts' => (int) env('AUTH_LOGIN_MAX_ATTEMPTS', 5),
        'lockout_seconds' => (int) env('AUTH_LOGIN_LOCKOUT_SECONDS', 60),
        'ip_limit_per_minute' => (int) env('AUTH_LOGIN_IP_LIMIT_PER_MINUTE', 10),
    ],

    'image_uploads' => [
        'max_per_minute' => (int) env('IMAGE_UPLOADS_MAX_PER_MINUTE', 10),
    ],

    'inquiries' => [
        'max_per_hour' => (int) env('INQUIRIES_MAX_PER_HOUR', 5),
    ],

    'testimonials' => [
        'max_per_hour' => (int) env('TESTIMONIALS_MAX_PER_HOUR', 5),
    ],

];
