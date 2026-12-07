<?php

namespace Tests\Feature\BusinessInfo;

use App\Features\Admins\Models\Admin;
use App\Features\BusinessInfo\Models\ContactDetail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ContactDetailsAndSocialLinksTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->actingAs(Admin::factory()->create(), 'web');
    }

    public function test_add_edit_reorder_and_delete_contact_details(): void
    {
        $email = $this->postJson('/api/contact-details', ['type' => 'email', 'value' => 'info@lumora-sl.com'])
            ->assertCreated()
            ->json('data.contact_detail_id');
        $location = $this->postJson('/api/contact-details', ['type' => 'location', 'value' => 'Beirut, Lebanon'])
            ->assertCreated()
            ->json('data.contact_detail_id');

        $this->putJson("/api/contact-details/{$location}", ['type' => 'location', 'value' => 'Jounieh, Lebanon'])
            ->assertOk()
            ->assertJsonPath('data.value', 'Jounieh, Lebanon');

        $this->putJson('/api/contact-details/order', ['ids' => [$location, $email]])
            ->assertOk()
            ->assertJsonPath('data.0.contact_detail_id', $location);

        $this->deleteJson("/api/contact-details/{$email}")->assertNoContent();
        $this->assertSame(1, ContactDetail::count());
    }

    public function test_an_email_must_be_a_valid_address_but_a_location_is_free_text(): void
    {
        $this->postJson('/api/contact-details', ['type' => 'email', 'value' => 'not an email'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['value']);

        $this->postJson('/api/contact-details', ['type' => 'location', 'value' => 'Near the old souk, 2nd floor'])
            ->assertCreated();

        $this->postJson('/api/contact-details', ['type' => 'fax', 'value' => '123'])
            ->assertJsonValidationErrors(['type']);
    }

    public function test_add_edit_reorder_and_delete_social_links(): void
    {
        $instagram = $this->postJson('/api/social-links', ['platform' => 'instagram', 'url' => 'https://instagram.com/lumora'])
            ->assertCreated()
            ->json('data.social_link_id');
        $facebook = $this->postJson('/api/social-links', ['platform' => 'facebook', 'url' => 'https://facebook.com/lumora'])
            ->assertCreated()
            ->json('data.social_link_id');

        $this->putJson("/api/social-links/{$instagram}", ['platform' => 'instagram', 'url' => 'https://instagram.com/lumora.spa'])
            ->assertOk()
            ->assertJsonPath('data.url', 'https://instagram.com/lumora.spa');

        $this->putJson('/api/social-links/order', ['ids' => [$facebook, $instagram]])
            ->assertOk()
            ->assertJsonPath('data.0.platform', 'facebook');

        $this->deleteJson("/api/social-links/{$facebook}")->assertNoContent();
    }

    public function test_only_known_platforms_each_once_and_real_links(): void
    {
        $this->postJson('/api/social-links', ['platform' => 'instagramm', 'url' => 'https://instagram.com/lumora'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['platform' => 'The platform must be one of: facebook, instagram,']);

        $this->postJson('/api/social-links', ['platform' => 'instagram', 'url' => 'https://instagram.com/lumora'])->assertCreated();

        $this->postJson('/api/social-links', ['platform' => 'instagram', 'url' => 'https://instagram.com/other'])
            ->assertJsonValidationErrors(['platform' => 'already linked']);

        $this->postJson('/api/social-links', ['platform' => 'tiktok', 'url' => 'javascript:alert(1)'])
            ->assertJsonValidationErrors(['url']);
    }
}
