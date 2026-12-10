<?php

namespace Tests\Feature\Team;

use App\Features\Admins\Models\Admin;
use App\Features\Team\Models\TeamMember;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Fakes\FakeImageStorage;
use Tests\TestCase;

class TeamTest extends TestCase
{
    use RefreshDatabase;

    private function asAdmin(): self
    {
        return $this->actingAs(Admin::factory()->create(), 'web');
    }

    private function addMember(string $name): TeamMember
    {
        $id = $this->post('/api/team-members', ['name' => $name, 'role' => 'Therapist', 'image' => $this->fakeImage()], ['Accept' => 'application/json'])
            ->assertCreated()
            ->json('data.team_member_id');

        return TeamMember::findOrFail($id);
    }

    public function test_guests_can_see_the_team_but_not_manage_it(): void
    {
        $this->getJson('/api/team-members')->assertOk()->assertJsonCount(0, 'data');
        $this->postJson('/api/team-members', [])->assertUnauthorized();
        $this->patchJson('/api/team-members/1', [])->assertUnauthorized();
        $this->deleteJson('/api/team-members/1')->assertUnauthorized();
    }

    public function test_members_are_listed_in_the_order_they_were_added(): void
    {
        $this->asAdmin();
        $first = $this->addMember('Rana');
        $this->addMember('Maya');

        $this->assertStringStartsWith('/lumora-images/team/', $first->image_path);

        $this->getJson('/api/team-members')
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Rana')
            ->assertJsonPath('data.1.name', 'Maya')
            ->assertJsonPath('data.0.image_url', FakeImageStorage::URL.$first->image_path);
    }

    public function test_name_role_and_image_are_required(): void
    {
        $this->asAdmin()
            ->post('/api/team-members', [], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'role', 'image']);
    }

    public function test_patch_changes_only_what_was_sent(): void
    {
        $this->asAdmin();
        $member = $this->addMember('Rana');
        $oldFileId = $member->image_file_id;

        $this->patchJson("/api/team-members/{$member->team_member_id}", ['role' => 'Manager'])
            ->assertOk()
            ->assertJsonPath('data.name', 'Rana')
            ->assertJsonPath('data.role', 'Manager');
        $this->imageStorage->assertExists($oldFileId);

        $this->post("/api/team-members/{$member->team_member_id}", ['_method' => 'PATCH', 'image' => $this->fakeImage()], ['Accept' => 'application/json'])
            ->assertOk()
            ->assertJsonPath('data.role', 'Manager');
        $this->imageStorage->assertMissing($oldFileId);
        $this->imageStorage->assertExists($member->refresh()->image_file_id);
    }

    public function test_delete_removes_the_member_and_the_photo(): void
    {
        $this->asAdmin();
        $member = $this->addMember('Rana');

        $this->deleteJson("/api/team-members/{$member->team_member_id}")->assertNoContent();

        $this->assertModelMissing($member);
        $this->imageStorage->assertMissing($member->image_file_id);
    }
}
