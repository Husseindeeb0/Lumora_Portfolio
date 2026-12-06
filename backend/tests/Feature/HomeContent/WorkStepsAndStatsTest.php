<?php

namespace Tests\Feature\HomeContent;

use App\Features\Admins\Models\Admin;
use App\Features\HomeContent\Models\Stat;
use App\Features\HomeContent\Models\WorkStep;
use Database\Seeders\HomeContentSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WorkStepsAndStatsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(HomeContentSeeder::class);
        $this->actingAs(Admin::factory()->create(), 'web');
    }

    public function test_list_work_steps_in_order(): void
    {
        $this->getJson('/api/work-steps')
            ->assertOk()
            ->assertJsonCount(3, 'data')
            ->assertJsonPath('data.0.title', 'Personalized Consultation');
    }

    public function test_edit_a_work_step_text_keeps_its_image(): void
    {
        $step = WorkStep::first();
        $kept = $this->imageStorage->existing('work-steps');
        $step->update(['image_path' => $kept->path, 'image_file_id' => $kept->fileId]);

        $this->putJson("/api/work-steps/{$step->work_step_id}", ['title' => 'New title', 'description' => 'New text'])
            ->assertOk()
            ->assertJsonPath('data.title', 'New title');

        $this->assertSame($kept->fileId, $step->refresh()->image_file_id);
        $this->imageStorage->assertExists($kept->fileId);
    }

    public function test_edit_a_work_step_with_a_new_image(): void
    {
        $step = WorkStep::first();

        $this->post("/api/work-steps/{$step->work_step_id}", [
            '_method' => 'PUT',
            'title' => $step->title,
            'description' => $step->description,
            'image' => $this->fakeImage(),
        ], ['Accept' => 'application/json'])->assertOk();

        $step->refresh();
        $this->imageStorage->assertExists($step->image_file_id);
        $this->assertStringStartsWith('/lumora-images/work-steps/', $step->image_path);
    }

    public function test_update_all_four_stats(): void
    {
        $this->putJson('/api/stats', [
            'skilled_therapists' => 12,
            'personalized_experiences' => 30,
            'beauty_categories' => 16,
            'premium_brands' => 25,
        ])
            ->assertOk()
            ->assertJsonCount(4, 'data');

        $this->assertSame(12, Stat::where('key', 'skilled_therapists')->value('value'));
        $this->assertSame(25, Stat::where('key', 'premium_brands')->value('value'));
    }

    public function test_stats_need_all_four_non_negative_numbers(): void
    {
        $this->putJson('/api/stats', ['skilled_therapists' => -1, 'beauty_categories' => 'many'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['skilled_therapists', 'personalized_experiences', 'beauty_categories', 'premium_brands']);
    }
}
