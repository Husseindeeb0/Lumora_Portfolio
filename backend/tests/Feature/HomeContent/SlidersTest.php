<?php

namespace Tests\Feature\HomeContent;

use App\Features\Admins\Models\Admin;
use App\Features\HomeContent\Models\Slider;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

class SlidersTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->actingAs(Admin::factory()->create(), 'web');
    }

    private function postSlider(string $type, ?UploadedFile $image = null): TestResponse
    {
        return $this->post('/api/sliders', ['image' => $image ?? $this->fakeImage(), 'type' => $type], ['Accept' => 'application/json']);
    }

    private function addSlider(string $type): Slider
    {
        $this->postSlider($type)->assertCreated();

        return Slider::query()->latest('slider_id')->firstOrFail();
    }

    public function test_new_sliders_go_to_the_end_of_their_own_type(): void
    {
        $this->assertSame(1, $this->addSlider('desktop')->sort_order);
        $this->assertSame(2, $this->addSlider('desktop')->sort_order);
        $this->assertSame(1, $this->addSlider('mobile')->sort_order);

        $this->assertSame(3, $this->imageStorage->count());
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
        $this->postSlider('tablet')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['type']);
    }

    public function test_desktop_sliders_need_a_wider_image_than_mobile_ones(): void
    {
        $this->postSlider('mobile', $this->fakeImage(800, 1400))->assertCreated();

        $this->postSlider('desktop', $this->fakeImage(800, 1400))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['image' => 'at least 1600 pixels wide']);
    }

    public function test_each_type_has_a_maximum_number_of_sliders(): void
    {
        config(['home_content.max_sliders_per_type' => 2]);
        $this->addSlider('desktop');
        $this->addSlider('desktop');

        $this->postSlider('desktop')
            ->assertConflict()
            ->assertJsonPath('message', 'You can add at most 2 desktop sliders. Delete one first.');

        $this->assertSame(2, $this->imageStorage->count());
        $this->addSlider('mobile');
    }

    public function test_replace_image_with_method_spoofing(): void
    {
        $slider = $this->addSlider('desktop');
        $oldFileId = $slider->image_file_id;

        // How the frontend sends a file update: POST with _method=PUT.
        $this->post("/api/sliders/{$slider->slider_id}", ['_method' => 'PUT', 'image' => $this->fakeImage()], ['Accept' => 'application/json'])
            ->assertOk();

        $slider->refresh();
        $this->assertNotSame($oldFileId, $slider->image_file_id);
        $this->imageStorage->assertMissing($oldFileId);
        $this->imageStorage->assertExists($slider->image_file_id);
    }

    public function test_each_type_is_reordered_separately(): void
    {
        $first = $this->addSlider('desktop');
        $second = $this->addSlider('desktop');
        $mobile = $this->addSlider('mobile');

        $this->putJson('/api/sliders/order', ['type' => 'desktop', 'ids' => [$second->slider_id, $mobile->slider_id]])
            ->assertJsonValidationErrors(['ids.1']);

        $this->putJson('/api/sliders/order', ['type' => 'desktop', 'ids' => [$second->slider_id, $first->slider_id]])
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.slider_id', $second->slider_id)
            ->assertJsonPath('data.1.sort_order', 2);

        $this->assertSame(1, $mobile->refresh()->sort_order);
    }

    public function test_delete_removes_the_slider_and_its_image(): void
    {
        $slider = $this->addSlider('mobile');

        $this->deleteJson("/api/sliders/{$slider->slider_id}")->assertNoContent();

        $this->assertModelMissing($slider);
        $this->imageStorage->assertMissing($slider->image_file_id);
    }
}
