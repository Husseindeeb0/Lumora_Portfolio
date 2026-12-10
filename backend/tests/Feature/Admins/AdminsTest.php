<?php

namespace Tests\Feature\Admins;

use App\Features\Admins\Models\Admin;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AdminsTest extends TestCase
{
    use RefreshDatabase;

    private Admin $me;

    protected function setUp(): void
    {
        parent::setUp();

        $this->me = Admin::factory()->create(['name' => 'Me']);
        $this->actingAs($this->me, 'web');
    }

    /**
     * Pretend the admin is logged in on another device (a database session row).
     */
    private function addSession(Admin $admin, string $sessionId): void
    {
        // Tests use the array session driver; the app uses database sessions.
        config(['session.driver' => 'database']);

        DB::table('sessions')->insert([
            'id' => $sessionId,
            'user_id' => $admin->admin_id,
            'payload' => '',
            'last_activity' => time(),
        ]);
    }

    public function test_guests_cannot_manage_admins(): void
    {
        $this->app['auth']->forgetGuards();

        $this->getJson('/api/admins')->assertUnauthorized();
        $this->postJson('/api/admins', [])->assertUnauthorized();
        $this->patchJson("/api/admins/{$this->me->admin_id}", [])->assertUnauthorized();
        $this->deleteJson("/api/admins/{$this->me->admin_id}")->assertUnauthorized();
    }

    public function test_list_admins_without_passwords(): void
    {
        Admin::factory()->create(['name' => 'Another']);

        $this->getJson('/api/admins')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.name', 'Another')
            ->assertJsonMissingPath('data.0.password')
            ->assertJsonMissingPath('data.0.remember_token');
    }

    public function test_show_an_admin_and_404_for_unknown_ones(): void
    {
        $this->getJson("/api/admins/{$this->me->admin_id}")
            ->assertOk()
            ->assertJsonPath('data.email', $this->me->email);

        $this->getJson('/api/admins/999')->assertNotFound();
    }

    public function test_create_admin(): void
    {
        $this->postJson('/api/admins', [
            'name' => 'New Admin',
            'email' => ' New@Example.com ',
            'password' => 'secret123',
        ])
            ->assertCreated()
            ->assertJsonPath('data.email', 'new@example.com')
            ->assertJsonMissingPath('data.password');

        $admin = Admin::where('email', 'new@example.com')->firstOrFail();
        $this->assertTrue(Hash::check('secret123', $admin->password));
    }

    public function test_create_validates_input(): void
    {
        $this->postJson('/api/admins', [
            'name' => '',
            'email' => $this->me->email,
            'password' => 'short',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'email', 'password']);
    }

    public function test_update_another_admin(): void
    {
        $other = Admin::factory()->create();

        $this->patchJson("/api/admins/{$other->admin_id}", [
            'name' => 'Renamed',
            'email' => 'renamed@example.com',
        ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Renamed');

        $other->refresh();
        $this->assertSame('renamed@example.com', $other->email);
        // No password sent: the old one still works.
        $this->assertTrue(Hash::check('password', $other->password));
    }

    public function test_update_own_profile_keeping_the_same_email(): void
    {
        $this->patchJson("/api/admins/{$this->me->admin_id}", [
            'name' => 'New Name',
            'email' => $this->me->email,
        ])->assertOk();

        $this->assertSame('New Name', $this->me->refresh()->name);
    }

    public function test_patch_changes_only_what_was_sent(): void
    {
        $email = $this->me->email;

        $this->patchJson("/api/admins/{$this->me->admin_id}", ['name' => 'Only Name'])
            ->assertOk()
            ->assertJsonPath('data.email', $email);

        // Required fields cannot be cleared: a null password is an error, not "keep it".
        $this->patchJson("/api/admins/{$this->me->admin_id}", ['password' => null])
            ->assertJsonValidationErrors(['password']);
        $this->assertTrue(Hash::check('password', $this->me->refresh()->password));
    }

    public function test_update_refuses_an_email_used_by_another_admin(): void
    {
        $other = Admin::factory()->create();

        $this->patchJson("/api/admins/{$this->me->admin_id}", [
            'name' => 'Me',
            'email' => $other->email,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email']);
    }

    public function test_new_password_logs_the_admin_out_everywhere(): void
    {
        $other = Admin::factory()->create();
        $other->setRememberToken('old-token');
        $other->save();
        $this->addSession($other, 'phone-session');

        $this->patchJson("/api/admins/{$other->admin_id}", [
            'name' => $other->name,
            'email' => $other->email,
            'password' => 'newpass123',
        ])->assertOk();

        $other->refresh();
        $this->assertTrue(Hash::check('newpass123', $other->password));
        $this->assertNotSame('old-token', $other->getRememberToken());
        $this->assertDatabaseMissing('sessions', ['id' => 'phone-session']);
    }

    public function test_cannot_delete_yourself(): void
    {
        $this->deleteJson("/api/admins/{$this->me->admin_id}")
            ->assertConflict()
            ->assertJsonPath('message', 'You cannot delete your own account.');

        $this->assertModelExists($this->me);
    }

    public function test_delete_another_admin_and_their_sessions(): void
    {
        $other = Admin::factory()->create();
        $this->addSession($other, 'their-session');

        $this->deleteJson("/api/admins/{$other->admin_id}")->assertNoContent();

        $this->assertModelMissing($other);
        $this->assertDatabaseMissing('sessions', ['id' => 'their-session']);
    }
}
