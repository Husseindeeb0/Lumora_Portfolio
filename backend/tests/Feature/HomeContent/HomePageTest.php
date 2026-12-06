<?php

namespace Tests\Feature\HomeContent;

use App\Features\Admins\Models\Admin;
use App\Features\HomeContent\Enums\SliderType;
use App\Features\HomeContent\Models\HomeContent;
use App\Features\HomeContent\Models\Slider;
use Database\Seeders\HomeContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Fakes\FakeImageStorage;
use Tests\TestCase;

class HomePageTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(HomeContentSeeder::class);
    }

    public function test_visitors_get_the_whole_homepage_in_one_request(): void
    {
        Slider::create(['image_path' => '/lumora-images/sliders/d.webp', 'image_file_id' => 'd', 'type' => SliderType::Desktop, 'sort_order' => 1]);
        Slider::create(['image_path' => '/lumora-images/sliders/m.webp', 'image_file_id' => 'm', 'type' => SliderType::Mobile, 'sort_order' => 1]);

        $this->getJson('/api/home')
            ->assertOk()
            ->assertJsonPath('data.content.services_section_title', 'What We Offer')
            ->assertJsonCount(1, 'data.sliders.desktop')
            ->assertJsonCount(1, 'data.sliders.mobile')
            ->assertJsonCount(3, 'data.work_steps')
            ->assertJsonCount(4, 'data.stats')
            ->assertJsonPath('data.stats.0.key', 'skilled_therapists')
            ->assertJsonPath('data.sliders.desktop.0.image_url', FakeImageStorage::URL.'/lumora-images/sliders/d.webp');
    }

    public function test_the_homepage_is_cached(): void
    {
        $this->getJson('/api/home')->assertJsonPath('data.content.mission', HomeContent::first()->mission);

        // Changed behind the API's back: the cached page does not see it.
        HomeContent::query()->update(['mission' => 'Changed directly']);

        $this->getJson('/api/home')->assertJsonPath('data.content.mission', fn ($mission) => $mission !== 'Changed directly');
    }

    public function test_an_admin_change_clears_the_cache(): void
    {
        $this->getJson('/api/home')->assertOk();

        $this->actingAs(Admin::factory()->create(), 'web')
            ->patchJson('/api/home-content', ['mission' => 'New mission'])
            ->assertOk();

        $this->getJson('/api/home')->assertJsonPath('data.content.mission', 'New mission');
    }
}
