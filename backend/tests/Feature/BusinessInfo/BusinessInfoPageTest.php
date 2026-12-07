<?php

namespace Tests\Feature\BusinessInfo;

use App\Features\Admins\Models\Admin;
use App\Features\BusinessInfo\Enums\ContactDetailType;
use App\Features\BusinessInfo\Enums\SocialPlatform;
use App\Features\BusinessInfo\Enums\Weekday;
use App\Features\BusinessInfo\Models\ContactDetail;
use App\Features\BusinessInfo\Models\Phone;
use App\Features\BusinessInfo\Models\SocialLink;
use App\Features\BusinessInfo\Models\WorkingHour;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BusinessInfoPageTest extends TestCase
{
    use RefreshDatabase;

    public function test_visitors_get_all_business_info_in_one_request(): void
    {
        Phone::create(['number' => '+961 70 123 456', 'is_primary' => true, 'sort_order' => 1]);
        ContactDetail::create(['type' => ContactDetailType::Location, 'value' => 'Beirut', 'sort_order' => 1]);
        ContactDetail::create(['type' => ContactDetailType::Email, 'value' => 'info@lumora-sl.com', 'sort_order' => 2]);
        SocialLink::create(['platform' => SocialPlatform::Instagram, 'url' => 'https://instagram.com/lumora', 'sort_order' => 1]);
        WorkingHour::create(['day' => Weekday::Tuesday, 'opens_at' => '10:00', 'closes_at' => '18:00']);

        $this->getJson('/api/business-info')
            ->assertOk()
            ->assertJsonPath('data.phones.0.is_primary', true)
            ->assertJsonPath('data.emails.0.value', 'info@lumora-sl.com')
            ->assertJsonCount(1, 'data.emails')
            ->assertJsonPath('data.locations.0.value', 'Beirut')
            ->assertJsonPath('data.social_links.0.platform', 'instagram')
            ->assertJsonPath('data.working_hours.0.day', 2)
            ->assertJsonPath('data.working_hours.0.closes_at', '18:00');
    }

    public function test_it_is_cached_and_an_admin_change_clears_the_cache(): void
    {
        $this->getJson('/api/business-info')->assertJsonCount(0, 'data.phones');

        // Changed behind the API's back: the cached response does not see it.
        Phone::create(['number' => '+961 70 123 456', 'is_primary' => true, 'sort_order' => 1]);
        $this->getJson('/api/business-info')->assertJsonCount(0, 'data.phones');

        // A change through the admin API clears the cache.
        $this->actingAs(Admin::factory()->create(), 'web')
            ->postJson('/api/social-links', ['platform' => 'tiktok', 'url' => 'https://tiktok.com/@lumora'])
            ->assertCreated();

        $this->getJson('/api/business-info')
            ->assertJsonCount(1, 'data.phones')
            ->assertJsonCount(1, 'data.social_links');
    }
}
