<?php

namespace Tests\Feature\Gallery;

use App\Features\Admins\Models\Admin;
use App\Features\Gallery\Models\GalleryImage;
use App\Features\SpaServices\Models\SpaService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Testing\TestResponse;
use Tests\Fakes\FakeImageStorage;
use Tests\TestCase;

class GalleryTest extends TestCase
{
    use RefreshDatabase;

    private SpaService $facial;

    private SpaService $massage;

    protected function setUp(): void
    {
        parent::setUp();

        $this->facial = SpaService::create(['name' => 'Facial', 'short_description' => 'Glow', 'main_image_path' => '/m.webp', 'main_image_file_id' => 'm', 'side_image_path' => '/s.webp', 'side_image_file_id' => 's']);
        $this->massage = SpaService::create(['name' => 'Massage', 'short_description' => 'Relax', 'main_image_path' => '/m.webp', 'main_image_file_id' => 'm', 'side_image_path' => '/s.webp', 'side_image_file_id' => 's']);
    }

    private function asAdmin(): self
    {
        return $this->actingAs(Admin::factory()->create(), 'web');
    }

    private function addImage(SpaService $service): GalleryImage
    {
        $id = $this->post('/api/gallery-images', ['spa_service_id' => $service->spa_service_id, 'image' => $this->fakeImage()], ['Accept' => 'application/json'])
            ->assertCreated()
            ->assertJsonPath('data.spa_service.name', $service->name)
            ->json('data.gallery_image_id');

        return GalleryImage::findOrFail($id);
    }

    /**
     * How the frontend sends a PATCH with a file: POST with _method=PATCH.
     *
     * @param  array<string, mixed>  $data
     */
    private function patchWithFiles(GalleryImage $image, array $data): TestResponse
    {
        return $this->post("/api/gallery-images/{$image->gallery_image_id}", ['_method' => 'PATCH', ...$data], ['Accept' => 'application/json']);
    }

    public function test_guests_cannot_manage_gallery_images(): void
    {
        $this->postJson('/api/gallery-images', [])->assertUnauthorized();
        $this->patchJson('/api/gallery-images/1', [])->assertUnauthorized();
        $this->deleteJson('/api/gallery-images/1')->assertUnauthorized();
    }

    public function test_add_images_newest_first_with_their_service(): void
    {
        $this->asAdmin();
        $first = $this->addImage($this->facial);
        $second = $this->addImage($this->massage);

        $this->assertStringStartsWith('/lumora-images/gallery/', $first->image_path);
        $this->imageStorage->assertExists($first->image_file_id);

        $this->getJson('/api/gallery-images')
            ->assertOk()
            ->assertJsonPath('data.0.gallery_image_id', $second->gallery_image_id)
            ->assertJsonPath('data.1.spa_service.spa_service_id', $this->facial->spa_service_id)
            ->assertJsonPath('data.1.image_url', FakeImageStorage::URL.$first->image_path);
    }

    public function test_the_service_must_exist_and_the_image_is_required(): void
    {
        $this->asAdmin()
            ->post('/api/gallery-images', ['spa_service_id' => 999], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['spa_service_id', 'image']);
    }

    public function test_patch_can_change_only_the_service_and_keep_the_image(): void
    {
        $this->asAdmin();
        $image = $this->addImage($this->facial);

        $this->patchJson("/api/gallery-images/{$image->gallery_image_id}", ['spa_service_id' => $this->massage->spa_service_id])
            ->assertOk()
            ->assertJsonPath('data.spa_service.name', 'Massage');

        $this->assertSame($image->image_file_id, $image->refresh()->image_file_id);
        $this->imageStorage->assertExists($image->image_file_id);
    }

    public function test_patch_can_replace_only_the_image(): void
    {
        $this->asAdmin();
        $image = $this->addImage($this->facial);
        $oldFileId = $image->image_file_id;

        $this->patchWithFiles($image, ['image' => $this->fakeImage()])
            ->assertOk()
            ->assertJsonPath('data.spa_service.name', 'Facial');

        $this->imageStorage->assertMissing($oldFileId);
        $this->imageStorage->assertExists($image->refresh()->image_file_id);
    }

    public function test_delete_removes_the_row_and_its_image(): void
    {
        $this->asAdmin();
        $image = $this->addImage($this->facial);

        $this->deleteJson("/api/gallery-images/{$image->gallery_image_id}")->assertNoContent();

        $this->assertModelMissing($image);
        $this->imageStorage->assertMissing($image->image_file_id);
    }

    public function test_bad_images_are_rejected(): void
    {
        $this->asAdmin()
            ->post('/api/gallery-images', [
                'spa_service_id' => $this->facial->spa_service_id,
                'image' => UploadedFile::fake()->createWithContent('logo.svg', '<svg xmlns="http://www.w3.org/2000/svg"></svg>'),
            ], ['Accept' => 'application/json'])
            ->assertJsonValidationErrors(['image']);

        $this->assertSame(0, $this->imageStorage->count());
    }

    public function test_the_public_gallery_is_cached_and_an_admin_change_clears_it(): void
    {
        $this->getJson('/api/gallery-images')->assertOk()->assertJsonCount(0, 'data');

        // Added behind the API's back: the cached page does not see it.
        GalleryImage::create(['spa_service_id' => $this->facial->spa_service_id, 'image_path' => '/lumora-images/gallery/a.webp', 'image_file_id' => 'a']);
        $this->getJson('/api/gallery-images')->assertJsonCount(0, 'data');

        $this->asAdmin();
        $this->addImage($this->massage);

        $this->getJson('/api/gallery-images')
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.spa_service.name', 'Massage')
            ->assertJsonPath('data.1.image_url', FakeImageStorage::URL.'/lumora-images/gallery/a.webp');
    }
}
