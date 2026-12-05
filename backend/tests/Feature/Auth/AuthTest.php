<?php

namespace Tests\Feature\Auth;

use App\Features\Admins\Models\Admin;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    private const FRONTEND = 'http://localhost:5173';

    protected function setUp(): void
    {
        parent::setUp();

        // Requests from the frontend's origin get Sanctum's session cookies.
        $this->withHeaders(['Origin' => self::FRONTEND, 'Referer' => self::FRONTEND]);
    }

    private function login(string $email, string $password): TestResponse
    {
        return $this->postJson('/api/auth/login', ['email' => $email, 'password' => $password]);
    }

    public function test_admin_can_log_in(): void
    {
        $admin = Admin::factory()->create();

        $this->login($admin->email, 'password')
            ->assertOk()
            ->assertJsonPath('data.admin_id', $admin->admin_id)
            ->assertJsonPath('data.email', $admin->email)
            ->assertJsonMissingPath('data.password');

        $this->assertAuthenticatedAs($admin, 'web');
    }

    public function test_wrong_password_and_unknown_email_get_the_same_error(): void
    {
        $admin = Admin::factory()->create();

        $wrongPassword = $this->login($admin->email, 'wrong-password')->assertUnprocessable();
        $unknownEmail = $this->login('nobody@example.com', 'password')->assertUnprocessable();

        $this->assertSame($wrongPassword->json('errors'), $unknownEmail->json('errors'));
        $this->assertGuest('web');
    }

    public function test_email_is_not_case_sensitive(): void
    {
        $admin = Admin::factory()->create(['email' => 'admin@example.com']);

        $this->login(' Admin@Example.COM ', 'password')->assertOk();

        $this->assertAuthenticatedAs($admin, 'web');
    }

    public function test_login_validates_input(): void
    {
        $this->postJson('/api/auth/login', ['email' => 'not-an-email'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email', 'password']);
    }

    public function test_login_is_locked_after_too_many_failed_attempts(): void
    {
        $admin = Admin::factory()->create();

        for ($i = 0; $i < config('auth.login_throttle.max_attempts'); $i++) {
            $this->login($admin->email, 'wrong-password')->assertUnprocessable();
        }

        // Even the right password is refused while locked.
        $response = $this->login($admin->email, 'password')->assertTooManyRequests();
        $this->assertGuest('web');

        $seconds = $response->json('retry_after');
        $this->assertIsInt($seconds);
        $this->assertTrue($seconds > 0 && $seconds <= config('auth.login_throttle.lockout_seconds'));
        $response->assertHeader('Retry-After', $seconds);
    }

    public function test_one_ip_is_limited_per_minute_across_all_emails(): void
    {
        $limit = config('auth.login_throttle.ip_limit_per_minute');

        // Different emails each time, so only the per-IP limit can trigger.
        for ($i = 0; $i < $limit; $i++) {
            $this->login("guess{$i}@example.com", 'password')->assertUnprocessable();
        }

        $response = $this->login('one-more@example.com', 'password')->assertTooManyRequests();

        $this->assertIsInt($response->json('retry_after'));
        $this->assertTrue($response->json('retry_after') > 0);
    }

    public function test_login_is_refused_from_other_websites(): void
    {
        $admin = Admin::factory()->create();

        $this->withHeaders(['Origin' => 'https://other-site.example', 'Referer' => 'https://other-site.example'])
            ->postJson('/api/auth/login', ['email' => $admin->email, 'password' => 'password'])
            ->assertForbidden();

        $this->assertGuest('web');
    }

    public function test_me_returns_the_logged_in_admin(): void
    {
        $admin = Admin::factory()->create();

        $this->actingAs($admin, 'web')
            ->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('data.admin_id', $admin->admin_id);
    }

    public function test_guests_cannot_use_protected_routes(): void
    {
        $this->getJson('/api/auth/me')->assertUnauthorized();
        $this->postJson('/api/auth/logout')->assertUnauthorized();
    }

    public function test_admin_can_log_out(): void
    {
        $admin = Admin::factory()->create();
        $this->login($admin->email, 'password')->assertOk();

        $this->postJson('/api/auth/logout')->assertNoContent();

        $this->assertGuest('web');
    }
}
