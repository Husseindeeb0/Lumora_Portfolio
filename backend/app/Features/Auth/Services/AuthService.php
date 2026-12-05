<?php

namespace App\Features\Auth\Services;

use App\Features\Admins\Models\Admin;
use App\Features\Auth\DTOs\LoginData;
use Illuminate\Contracts\Auth\StatefulGuard;
use Illuminate\Contracts\Session\Session;
use Illuminate\Http\Exceptions\ThrottleRequestsException;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthService
{
    /**
     * Failed attempts allowed per email and IP address before the login is locked.
     */
    private readonly int $maxAttempts;

    /**
     * How long a locked login stays locked, in seconds.
     */
    private readonly int $lockoutSeconds;

    public function __construct()
    {
        $this->maxAttempts = config('auth.login_throttle.max_attempts');
        $this->lockoutSeconds = config('auth.login_throttle.lockout_seconds');
    }

    /**
     * Log the admin in and start a fresh session.
     *
     * @throws ThrottleRequestsException When too many failed attempts were made (429 with retry_after).
     * @throws ValidationException When the email or password is wrong.
     */
    public function login(LoginData $data, Session $session): Admin
    {
        $throttleKey = $this->throttleKey($data);

        if (RateLimiter::tooManyAttempts($throttleKey, $this->maxAttempts)) {
            $seconds = RateLimiter::availableIn($throttleKey);

            throw new ThrottleRequestsException(
                __('auth.throttle', ['seconds' => $seconds, 'minutes' => ceil($seconds / 60)]),
                headers: ['Retry-After' => $seconds],
            );
        }

        $credentials = [
            'email' => $data->email,
            'password' => $data->password,
        ];

        if (! $this->guard()->attempt($credentials, $data->remember)) {
            RateLimiter::hit($throttleKey, $this->lockoutSeconds);

            // The same message for a wrong email or a wrong password, so nobody can find which emails exist.
            throw ValidationException::withMessages([
                'email' => __('auth.failed'),
            ]);
        }

        RateLimiter::clear($throttleKey);

        // A new session ID after login prevents session fixation.
        $session->regenerate();

        /** @var Admin */
        return $this->guard()->user();
    }

    /**
     * Log the admin out and destroy the session and its CSRF token.
     */
    public function logout(Session $session): void
    {
        $this->guard()->logout();

        $session->invalidate();
        $session->regenerateToken();
    }

    private function guard(): StatefulGuard
    {
        return Auth::guard('web');
    }

    private function throttleKey(LoginData $data): string
    {
        return Str::transliterate(Str::lower($data->email).'|'.$data->ipAddress);
    }
}
