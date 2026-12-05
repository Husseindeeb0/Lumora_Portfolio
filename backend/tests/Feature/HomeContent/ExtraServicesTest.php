<?php

namespace Tests\Feature\HomeContent;

use App\Features\Admins\Models\Admin;
use App\Features\HomeContent\Models\ExtraService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExtraServicesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->actingAs(Admin::factory()->create(), 'web');
    }

    public function test_add_list_rename_and_delete(): void
    {
        $id = $this->postJson('/api/extra-services', ['name' => 'Sauna Relax'])
            ->assertCreated()
            ->json('data.extra_service_id');

        $this->getJson('/api/extra-services')->assertJsonPath('data.0.name', 'Sauna Relax');

        $this->putJson("/api/extra-services/{$id}", ['name' => 'Lash Lift'])
            ->assertOk()
            ->assertJsonPath('data.name', 'Lash Lift');

        $this->deleteJson("/api/extra-services/{$id}")->assertNoContent();
        $this->assertSame(0, ExtraService::count());
    }

    public function test_name_is_required(): void
    {
        $this->postJson('/api/extra-services', ['name' => ''])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name']);
    }

    public function test_unknown_id_is_404(): void
    {
        $this->putJson('/api/extra-services/999', ['name' => 'X'])->assertNotFound();
    }
}
