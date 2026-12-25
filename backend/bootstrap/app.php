<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Exceptions\ThrottleRequestsException;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        api: __DIR__.'/../routes/api.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Requests from the frontend (SANCTUM_STATEFUL_DOMAINS) get session cookies and CSRF protection.
        $middleware->statefulApi();

        // In production, requests pass through Cloudflare and Render's proxy before they reach Laravel.
        // Trusting them makes $request->ip() the visitor's IP (the first one in X-Forwarded-For, which the
        // Cloudflare Worker sets), so each visitor has their own rate limit counter, and tells Laravel the
        // request was HTTPS. Locally there is no proxy and nothing changes.
        $middleware->trustProxies(at: ['0.0.0.0/0', '::/0']);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        // Every 429 answer from the API has the same shape, with the seconds to wait for the frontend's countdown.
        $exceptions->render(function (ThrottleRequestsException $exception, Request $request) {
            if (! $request->is('api/*')) {
                return null;
            }

            $headers = $exception->getHeaders();

            return response()->json([
                'message' => $exception->getMessage(),
                'retry_after' => (int) ($headers['Retry-After'] ?? 60),
            ], 429, $headers);
        });
    })->create();
