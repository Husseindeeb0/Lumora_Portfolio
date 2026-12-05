<?php

namespace Tests\Feature\HomeContent;

use App\Features\Admins\Models\Admin;
use App\Features\HomeContent\Models\Slider;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SlidersTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('public');
        $this->actingAs(Admin::factory()->create(), 'web');
    }

    private function addSlider(string $type): Slider
    {
        $this->post('/api/sliders', ['image' => $this->fakeImage(), 'type' => $type], ['Accept' => 'application/json'])
            ->assertCreated();

        return Slider::query()->latest('slider_id')->firstOrFail();
    }

    public function test_new_sliders_go_to_the_end_of_their_own_type(): void
    {
        $this->assertSame(1, $this->addSlider('desktop')->sort_order);
        $this->assertSame(2, $this->addSlider('desktop')->sort_order);
        $this->assertSame(1, $this->addSlider('mobile')->sort_order);

        Storage::disk('public')->assertExists(Slider::pluck('image')->all());
    }

    public function test_list_can_be_filtered_by_type(): void
    {
        $this->addSlider('desktop');
        $this->addSlider('mobile');

        $this->getJson('/api/sliders')->assertJsonCount(2, 'data');
        $this->getJson('/api/sliders?type=mobile')->assertJsonCount(1, 'data')->assertJsonPath('data.0.type', 'mobile');
        $this->getJson('/api/sliders?type=tablet')->assertUnprocessable();
    }

    public function test_type_must_be_desktop_or_mobile(): void
    {
        $this->post('/api/sliders', ['image' => $this->fakeImage(), 'type' => 'tablet'], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['type']);
    }

    public function test_replace_image_with_method_spoofing(): void
    {
        $slider = $this->addSlider('desktop');
        $oldImage = $slider->image;

        // How the frontend sends a file update: POST with _method=PUT.
        $this->post("/api/sliders/{$slider->slider_id}", ['_method' => 'PUT', 'image' => $this->fakeImage()], ['Accept' => 'application/json'])
            ->assertOk();

        $slider->refresh();
        $this->assertNotSame($oldImage, $slider->image);
        Storage::disk('public')->assertMissing($oldImage);
        Storage::disk('public')->assertExists($slider->image);
    }

    public function test_delete_removes_the_slider_and_its_image(): void
    {
        $slider = $this->addSlider('mobile');

        $this->deleteJson("/api/sliders/{$slider->slider_id}")->assertNoContent();

        $this->assertModelMissing($slider);
        Storage::disk('public')->assertMissing($slider->image);
    }
}
