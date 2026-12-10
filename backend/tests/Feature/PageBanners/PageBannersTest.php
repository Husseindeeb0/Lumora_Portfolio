<?php

namespace Tests\Feature\PageBanners;

use App\Features\Admins\Models\Admin;
use App\Features\PageBanners\Models\PageBanner;
use Database\Seeders\PageBannerSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Testing\TestResponse;
use Tests\Fakes\FakeImageStorage;
use Tests\TestCase;

class PageBannersTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(PageBannerSeeder::class);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function patchBanner(string $key, array $data): TestResponse
    {
        return $this->post("/api/page-banners/{$key}", ['_method' => 'PATCH', ...$data], ['Accept' => 'application/json']);
    }

    public function test_everyone_sees_the_four_banners_without_images_at_first(): void
    {
        $this->getJson('/api/page-banners')
            ->assertOk()
            ->assertJsonCount(4, 'data')
            ->assertJsonPath('data.0.key', 'gallery')
            ->assertJsonPath('data.3.title', 'Lumora Collection')
            ->assertJsonPath('data.0.image_url', null);
    }

    public function test_guests_cannot_change_a_banner(): void
    {
        $this->patchBanner('gallery', ['image' => $this->fakeImage()])->assertUnauthorized();
    }

    public function test_an_admin_replaces_a_banner_image_by_key(): void
    {
        $this->actingAs(Admin::factory()->create(), 'web');

        $this->patchBanner('gallery', ['image' => $this->fakeImage()])->assertOk();
        $banner = PageBanner::query()->where('key', 'gallery')->sole();
        $oldFileId = $banner->image_file_id;
        $this->assertStringStartsWith('/lumora-images/page-banners/', $banner->image_path);

        $this->patchBanner('gallery', ['image' => $this->fakeImage()])
            ->assertOk()
            ->assertJsonPath('data.image_url', FakeImageStorage::URL.$banner->refresh()->image_path);

        $this->imageStorage->assertMissing($oldFileId);
        $this->imageStorage->assertExists($banner->image_file_id);
    }

    public function test_banners_need_a_full_width_image_and_a_known_key(): void
    {
        $this->actingAs(Admin::factory()->create(), 'web');

        $this->patchBanner('gallery', ['image' => $this->fakeImage(800, 400)])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['image']);

        $this->patchBanner('unknown', ['image' => $this->fakeImage()])->assertNotFound();
    }
}
