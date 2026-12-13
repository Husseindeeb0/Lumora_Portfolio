<?php

namespace Tests\Feature\SpaServices;

use App\Features\Admins\Models\Admin;
use App\Features\Gallery\Models\GalleryImage;
use App\Features\Inquiries\Models\Inquiry;
use App\Features\SpaServices\Models\ServiceBenefit;
use App\Features\SpaServices\Models\SpaService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Testing\TestResponse;
use Tests\Fakes\FakeImageStorage;
use Tests\TestCase;

class SpaServicesTest extends TestCase
{
    use RefreshDatabase;

    private function asAdmin(): self
    {
        return $this->actingAs(Admin::factory()->create(), 'web');
    }

    private function addService(string $name): SpaService
    {
        $id = $this->post('/api/spa-services', [
            'name' => $name,
            'short_description' => "{$name} short",
            'long_description' => "{$name} long",
            'main_image' => $this->fakeImage(),
            'side_image' => $this->fakeImage(),
        ], ['Accept' => 'application/json'])
            ->assertCreated()
            ->json('data.spa_service_id');

        return SpaService::findOrFail($id);
    }

    private function addBenefit(SpaService $service, string $text): ServiceBenefit
    {
        $id = $this->postJson("/api/spa-services/{$service->spa_service_id}/benefits", ['text' => $text])
            ->assertCreated()
            ->json('data.service_benefit_id');

        return ServiceBenefit::findOrFail($id);
    }

    /**
     * How the frontend sends a PATCH with a file: POST with _method=PATCH.
     *
     * @param  array<string, mixed>  $data
     */
    private function patchWithFiles(SpaService $service, array $data): TestResponse
    {
        return $this->post("/api/spa-services/{$service->spa_service_id}", ['_method' => 'PATCH', ...$data], ['Accept' => 'application/json']);
    }

    public function test_guests_can_read_but_not_manage_services(): void
    {
        $this->getJson('/api/spa-services')->assertOk();
        $this->postJson('/api/spa-services', [])->assertUnauthorized();
        $this->putJson('/api/spa-services/order', [])->assertUnauthorized();
        $this->postJson('/api/spa-services/1/benefits', [])->assertUnauthorized();
    }

    public function test_the_list_is_short_and_in_order_and_the_details_have_everything(): void
    {
        $this->asAdmin();
        $facial = $this->addService('Facial');
        $this->addService('Massage');
        $this->addBenefit($facial, 'Glowing skin');
        $this->addBenefit($facial, 'Less stress');

        $this->assertStringStartsWith('/lumora-images/spa-services/', $facial->main_image_path);
        $this->imageStorage->assertExists($facial->side_image_file_id);

        $this->getJson('/api/spa-services')
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Facial')
            ->assertJsonPath('data.1.name', 'Massage')
            ->assertJsonPath('data.0.main_image_url', FakeImageStorage::URL.$facial->main_image_path)
            ->assertJsonPath('data.0.side_image_url', FakeImageStorage::URL.$facial->side_image_path)
            ->assertJsonMissingPath('data.0.long_description')
            ->assertJsonMissingPath('data.0.benefits');

        $this->getJson("/api/spa-services/{$facial->spa_service_id}")
            ->assertOk()
            ->assertJsonPath('data.long_description', 'Facial long')
            ->assertJsonPath('data.side_image_url', FakeImageStorage::URL.$facial->side_image_path)
            ->assertJsonPath('data.benefits.0.text', 'Glowing skin')
            ->assertJsonPath('data.benefits.1.text', 'Less stress');
    }

    public function test_both_images_are_required_and_the_name_is_unique(): void
    {
        $this->asAdmin();
        $this->addService('Facial');

        $this->post('/api/spa-services', ['name' => 'Facial', 'short_description' => 'x'], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'main_image', 'side_image']);
    }

    public function test_patch_changes_only_what_was_sent(): void
    {
        $this->asAdmin();
        $service = $this->addService('Facial');
        $oldMain = $service->main_image_file_id;
        $oldSide = $service->side_image_file_id;

        $this->patchWithFiles($service, ['short_description' => 'New short', 'side_image' => $this->fakeImage()])
            ->assertOk()
            ->assertJsonPath('data.name', 'Facial')
            ->assertJsonPath('data.short_description', 'New short')
            ->assertJsonPath('data.long_description', 'Facial long');

        $service->refresh();
        $this->assertSame($oldMain, $service->main_image_file_id);
        $this->imageStorage->assertExists($oldMain);
        $this->imageStorage->assertMissing($oldSide);
        $this->imageStorage->assertExists($service->side_image_file_id);

        // Keeping its own name is not a "name already taken" error.
        $this->patchJson("/api/spa-services/{$service->spa_service_id}", ['name' => 'Facial'])->assertOk();

        // An optional field sent as null is cleared; a required one sent as null is an error.
        $this->patchJson("/api/spa-services/{$service->spa_service_id}", ['long_description' => null])
            ->assertOk()
            ->assertJsonPath('data.long_description', null)
            ->assertJsonPath('data.short_description', 'New short');
        $this->patchJson("/api/spa-services/{$service->spa_service_id}", ['name' => null])
            ->assertJsonValidationErrors(['name']);
    }

    public function test_renaming_a_service_clears_the_gallery_cache(): void
    {
        $this->asAdmin();
        $service = $this->addService('Facial');
        GalleryImage::create(['spa_service_id' => $service->spa_service_id, 'image_path' => '/g.webp', 'image_file_id' => 'g']);

        $this->getJson('/api/gallery-images')->assertJsonPath('data.0.spa_service.name', 'Facial');

        $this->patchJson("/api/spa-services/{$service->spa_service_id}", ['name' => 'Glow Facial'])->assertOk();

        $this->getJson('/api/gallery-images')->assertJsonPath('data.0.spa_service.name', 'Glow Facial');
    }

    public function test_reorder_services(): void
    {
        $this->asAdmin();
        $first = $this->addService('Facial');
        $second = $this->addService('Massage');

        $this->putJson('/api/spa-services/order', ['ids' => [$second->spa_service_id, $first->spa_service_id]])
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Massage');

        $this->putJson('/api/spa-services/order', ['ids' => [$first->spa_service_id]])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['ids']);
    }

    public function test_a_service_with_gallery_images_cannot_be_deleted(): void
    {
        $this->asAdmin();
        $service = $this->addService('Facial');
        GalleryImage::create(['spa_service_id' => $service->spa_service_id, 'image_path' => '/g.webp', 'image_file_id' => 'g']);

        $this->deleteJson("/api/spa-services/{$service->spa_service_id}")
            ->assertConflict()
            ->assertJsonPath('message', 'This service has 1 gallery images. Delete them or move them to another service first.');

        $this->assertModelExists($service);
    }

    public function test_delete_removes_benefits_and_images_and_keeps_inquiries(): void
    {
        $this->asAdmin();
        $service = $this->addService('Facial');
        $benefit = $this->addBenefit($service, 'Glowing skin');
        $inquiry = Inquiry::create([
            'name' => 'Sara', 'email' => 'sara@example.com', 'country_code' => '+961', 'phone' => '70 123 456',
            'spa_service_id' => $service->spa_service_id, 'message' => 'Hi',
        ]);

        $this->deleteJson("/api/spa-services/{$service->spa_service_id}")->assertNoContent();

        $this->assertModelMissing($service);
        $this->assertModelMissing($benefit);
        $this->assertNull($inquiry->refresh()->spa_service_id);
        $this->imageStorage->assertMissing($service->main_image_file_id);
        $this->imageStorage->assertMissing($service->side_image_file_id);
    }

    public function test_benefits_can_be_edited_reordered_and_deleted(): void
    {
        $this->asAdmin();
        $service = $this->addService('Facial');
        $first = $this->addBenefit($service, 'Glowing skin');
        $second = $this->addBenefit($service, 'Less stress');
        $base = "/api/spa-services/{$service->spa_service_id}/benefits";

        $this->patchJson("{$base}/{$first->service_benefit_id}", ['text' => 'Soft skin'])
            ->assertOk()
            ->assertJsonPath('data.text', 'Soft skin');

        $this->putJson("{$base}/order", ['ids' => [$second->service_benefit_id, $first->service_benefit_id]])
            ->assertOk()
            ->assertJsonPath('data.0.text', 'Less stress');

        $this->deleteJson("{$base}/{$first->service_benefit_id}")->assertNoContent();
        $this->getJson($base)->assertJsonCount(1, 'data');
    }

    public function test_a_benefit_cannot_be_reached_through_another_service(): void
    {
        $this->asAdmin();
        $facial = $this->addService('Facial');
        $massage = $this->addService('Massage');
        $benefit = $this->addBenefit($facial, 'Glowing skin');

        $this->patchJson("/api/spa-services/{$massage->spa_service_id}/benefits/{$benefit->service_benefit_id}", ['text' => 'Hacked'])
            ->assertNotFound();
        $this->deleteJson("/api/spa-services/{$massage->spa_service_id}/benefits/{$benefit->service_benefit_id}")
            ->assertNotFound();
        $this->putJson("/api/spa-services/{$massage->spa_service_id}/benefits/order", ['ids' => [$benefit->service_benefit_id]])
            ->assertUnprocessable();

        $this->assertSame('Glowing skin', $benefit->refresh()->text);
    }
}
