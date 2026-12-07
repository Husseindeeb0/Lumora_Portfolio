<?php

namespace Tests\Feature\BusinessInfo;

use App\Features\Admins\Models\Admin;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WorkingHoursTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->actingAs(Admin::factory()->create(), 'web');
    }

    public function test_days_are_listed_monday_to_sunday_and_can_be_edited_and_removed(): void
    {
        $sunday = $this->postJson('/api/working-hours', ['day' => 7, 'opens_at' => '12:00', 'closes_at' => '16:00'])
            ->assertCreated()
            ->json('data.working_hour_id');
        $this->postJson('/api/working-hours', ['day' => 2, 'opens_at' => '10:00', 'closes_at' => '18:00'])->assertCreated();

        $this->getJson('/api/working-hours')
            ->assertOk()
            ->assertJsonPath('data.0.day', 2)
            ->assertJsonPath('data.0.opens_at', '10:00')
            ->assertJsonPath('data.1.day', 7);

        $this->putJson("/api/working-hours/{$sunday}", ['day' => 7, 'opens_at' => '11:00', 'closes_at' => '15:30'])
            ->assertOk()
            ->assertJsonPath('data.closes_at', '15:30');

        $this->deleteJson("/api/working-hours/{$sunday}")->assertNoContent();
        $this->getJson('/api/working-hours')->assertJsonCount(1, 'data');
    }

    public function test_each_day_once_with_valid_times(): void
    {
        $this->postJson('/api/working-hours', ['day' => 2, 'opens_at' => '10:00', 'closes_at' => '18:00'])->assertCreated();

        $this->postJson('/api/working-hours', ['day' => 2, 'opens_at' => '09:00', 'closes_at' => '17:00'])
            ->assertJsonValidationErrors(['day' => 'already has working hours']);

        $this->postJson('/api/working-hours', ['day' => 8, 'opens_at' => '09:00', 'closes_at' => '17:00'])
            ->assertJsonValidationErrors(['day' => 'from 1 (Monday) to 7 (Sunday)']);

        $this->postJson('/api/working-hours', ['day' => 3, 'opens_at' => '18:00', 'closes_at' => '10:00'])
            ->assertJsonValidationErrors(['closes_at' => 'after the opening time']);

        $this->postJson('/api/working-hours', ['day' => 3, 'opens_at' => '10am', 'closes_at' => '18:00'])
            ->assertJsonValidationErrors(['opens_at']);
    }

    public function test_editing_a_day_keeps_it_unique(): void
    {
        $this->postJson('/api/working-hours', ['day' => 1, 'opens_at' => '10:00', 'closes_at' => '18:00'])->assertCreated();
        $tuesday = $this->postJson('/api/working-hours', ['day' => 2, 'opens_at' => '10:00', 'closes_at' => '18:00'])
            ->json('data.working_hour_id');

        $this->putJson("/api/working-hours/{$tuesday}", ['day' => 2, 'opens_at' => '09:00', 'closes_at' => '18:00'])->assertOk();
        $this->putJson("/api/working-hours/{$tuesday}", ['day' => 1, 'opens_at' => '09:00', 'closes_at' => '18:00'])
            ->assertJsonValidationErrors(['day']);
    }
}
