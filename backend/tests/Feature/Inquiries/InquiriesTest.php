<?php

namespace Tests\Feature\Inquiries;

use App\Features\Admins\Models\Admin;
use App\Features\Inquiries\Models\Inquiry;
use App\Features\SpaServices\Models\SpaService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class InquiriesTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function form(array $overrides = []): array
    {
        return [
            'name' => 'Maya',
            'email' => 'maya@example.com',
            'country_code' => '+961',
            'phone' => '70 123 456',
            'message' => 'Do you have a free slot on Friday?',
            ...$overrides,
        ];
    }

    private function asAdmin(): self
    {
        return $this->actingAs(Admin::factory()->create(), 'web');
    }

    public function test_visitors_can_send_a_message_which_starts_unread(): void
    {
        $service = SpaService::create(['name' => 'Facial', 'short_description' => 'Glow', 'main_image_path' => '/m.webp', 'main_image_file_id' => 'm', 'side_image_path' => '/s.webp', 'side_image_file_id' => 's']);

        $this->postJson('/api/inquiries', $this->form(['spa_service_id' => $service->spa_service_id]))
            ->assertCreated()
            ->assertExactJson(['message' => 'Thank you! We will contact you soon.']);

        $inquiry = Inquiry::sole();
        $this->assertFalse($inquiry->is_read);
        $this->assertSame($service->spa_service_id, $inquiry->spa_service_id);
    }

    public function test_a_bot_that_fills_the_honeypot_gets_the_same_answer_but_nothing_is_saved(): void
    {
        $this->postJson('/api/inquiries', $this->form(['website' => 'https://spam.example']))
            ->assertCreated()
            ->assertExactJson(['message' => 'Thank you! We will contact you soon.']);

        $this->assertSame(0, Inquiry::count());
    }

    public function test_the_form_is_validated(): void
    {
        $this->postJson('/api/inquiries', $this->form([
            'email' => 'not-an-email',
            'country_code' => '961',
            'phone' => 'call me',
            'spa_service_id' => 999,
            'message' => '',
        ]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email', 'country_code', 'phone', 'spa_service_id', 'message']);
    }

    public function test_one_ip_can_send_only_a_few_messages_per_hour(): void
    {
        config(['rate_limits.inquiries.max_per_hour' => 2]);

        $this->postJson('/api/inquiries', $this->form())->assertCreated();
        $this->postJson('/api/inquiries', $this->form())->assertCreated();

        $this->postJson('/api/inquiries', $this->form())
            ->assertTooManyRequests()
            ->assertJsonStructure(['message', 'retry_after']);

        $this->assertSame(2, Inquiry::count());
    }

    public function test_guests_cannot_read_messages(): void
    {
        $this->getJson('/api/inquiries')->assertUnauthorized();
    }

    public function test_admins_get_newest_first_a_page_at_a_time_and_can_filter_unread(): void
    {
        config(['pagination.inquiries_per_page' => 2]);
        foreach (['First', 'Second', 'Third'] as $name) {
            $this->postJson('/api/inquiries', $this->form(['name' => $name]))->assertCreated();
        }
        Inquiry::where('name', 'Second')->update(['is_read' => true]);

        $this->asAdmin();

        $this->getJson('/api/inquiries')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.name', 'Third')
            ->assertJsonPath('meta.total', 3)
            ->assertJsonPath('meta.last_page', 2);

        $this->getJson('/api/inquiries?page=2')->assertJsonPath('data.0.name', 'First');

        $this->getJson('/api/inquiries?is_read=false')
            ->assertJsonPath('meta.total', 2)
            ->assertJsonPath('data.1.name', 'First');

        $this->getJson('/api/inquiries?is_read=maybe')->assertUnprocessable();

        $this->getJson('/api/inquiries?name=ir')
            ->assertJsonPath('meta.total', 2)
            ->assertJsonPath('data.0.name', 'Third');
        $this->getJson('/api/inquiries?name=ir&is_read=false')->assertJsonPath('meta.total', 2);
        $this->getJson('/api/inquiries?name=')->assertJsonPath('meta.total', 3);
    }

    public function test_admins_open_mark_and_delete_a_message(): void
    {
        $this->postJson('/api/inquiries', $this->form())->assertCreated();
        $inquiry = Inquiry::sole();
        $this->asAdmin();

        // Opening a message does not mark it as read.
        $this->getJson("/api/inquiries/{$inquiry->inquiry_id}")
            ->assertOk()
            ->assertJsonPath('data.message', 'Do you have a free slot on Friday?')
            ->assertJsonPath('data.spa_service', null)
            ->assertJsonPath('data.is_read', false);

        $this->patchJson("/api/inquiries/{$inquiry->inquiry_id}", ['is_read' => true])
            ->assertOk()
            ->assertJsonPath('data.is_read', true);

        $this->patchJson("/api/inquiries/{$inquiry->inquiry_id}", ['is_read' => false])
            ->assertJsonPath('data.is_read', false);

        $this->deleteJson("/api/inquiries/{$inquiry->inquiry_id}")->assertNoContent();
        $this->assertModelMissing($inquiry);
    }
}
