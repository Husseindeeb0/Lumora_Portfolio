<?php

namespace Tests\Feature\Testimonials;

use App\Features\Admins\Models\Admin;
use App\Features\Testimonials\Enums\TestimonialStatus;
use App\Features\Testimonials\Models\Testimonial;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Fakes\FakeImageStorage;
use Tests\TestCase;

class TestimonialsTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function form(array $overrides = []): array
    {
        return [
            'name' => 'Sara',
            'role' => 'Client',
            'message' => 'Lovely place!',
            'rating' => 5,
            ...$overrides,
        ];
    }

    private function asAdmin(): self
    {
        return $this->actingAs(Admin::factory()->create(), 'web');
    }

    private function makeTestimonial(TestimonialStatus $status): Testimonial
    {
        $testimonial = Testimonial::create($this->form());
        $testimonial->update(['status' => $status]);

        return $testimonial;
    }

    public function test_anyone_can_send_one_and_it_starts_pending(): void
    {
        $this->postJson('/api/testimonials', $this->form(['status' => 'approved']))
            ->assertCreated()
            ->assertExactJson(['message' => 'Thank you for your feedback!']);

        $testimonial = Testimonial::sole();
        $this->assertSame(TestimonialStatus::Pending, $testimonial->status);
        $this->assertNull($testimonial->image_path);
    }

    public function test_an_optional_photo_is_uploaded(): void
    {
        $this->post('/api/testimonials', $this->form(['image' => $this->fakeImage()]), ['Accept' => 'application/json'])
            ->assertCreated();

        $testimonial = Testimonial::sole();
        $this->assertStringStartsWith('/lumora-images/testimonials/', $testimonial->image_path);
        $this->imageStorage->assertExists($testimonial->image_file_id);
    }

    public function test_a_bot_that_fills_the_honeypot_gets_the_same_answer_but_nothing_is_saved(): void
    {
        $this->post('/api/testimonials', $this->form(['website' => 'spam.example', 'image' => $this->fakeImage()]), ['Accept' => 'application/json'])
            ->assertCreated();

        $this->assertSame(0, Testimonial::count());
        $this->assertSame(0, $this->imageStorage->count());
    }

    public function test_the_form_is_validated(): void
    {
        $this->postJson('/api/testimonials', ['rating' => 6])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'role', 'message', 'rating']);
    }

    public function test_the_form_is_rate_limited_per_ip(): void
    {
        config(['rate_limits.testimonials.max_per_hour' => 2]);

        $this->postJson('/api/testimonials', $this->form())->assertCreated();
        $this->postJson('/api/testimonials', $this->form())->assertCreated();
        $this->postJson('/api/testimonials', $this->form())->assertTooManyRequests()->assertJsonStructure(['message', 'retry_after']);
    }

    public function test_guests_cannot_read_or_moderate(): void
    {
        $testimonial = $this->makeTestimonial(TestimonialStatus::Pending);

        $this->getJson('/api/testimonials')->assertUnauthorized();
        $this->getJson("/api/testimonials/{$testimonial->testimonial_id}")->assertUnauthorized();
        $this->patchJson("/api/testimonials/{$testimonial->testimonial_id}", ['status' => 'approved'])->assertUnauthorized();
        $this->deleteJson("/api/testimonials/{$testimonial->testimonial_id}")->assertUnauthorized();
    }

    public function test_the_list_is_paginated_newest_first_and_filters_by_status(): void
    {
        config(['pagination.testimonials_per_page' => 2]);
        $this->makeTestimonial(TestimonialStatus::Approved);
        $this->makeTestimonial(TestimonialStatus::Pending);
        $newest = $this->makeTestimonial(TestimonialStatus::Pending);

        $this->asAdmin()->getJson('/api/testimonials')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.testimonial_id', $newest->testimonial_id)
            ->assertJsonPath('meta.total', 3)
            ->assertJsonPath('meta.last_page', 2);

        $this->getJson('/api/testimonials?status=pending')->assertJsonPath('meta.total', 2);
        $this->getJson('/api/testimonials?status=approved')->assertJsonPath('meta.total', 1);
        $this->getJson('/api/testimonials?status=unknown')->assertUnprocessable();
    }

    public function test_an_admin_approves_or_rejects(): void
    {
        $testimonial = $this->makeTestimonial(TestimonialStatus::Pending);

        $this->asAdmin()->patchJson("/api/testimonials/{$testimonial->testimonial_id}", ['status' => 'approved'])
            ->assertOk()
            ->assertJsonPath('data.status', 'approved')
            ->assertJsonPath('data.message', 'Lovely place!');

        $this->patchJson("/api/testimonials/{$testimonial->testimonial_id}", ['status' => 'maybe'])
            ->assertJsonValidationErrors(['status']);
    }

    public function test_delete_removes_the_row_and_its_photo(): void
    {
        $this->post('/api/testimonials', $this->form(['image' => $this->fakeImage()]), ['Accept' => 'application/json']);
        $testimonial = Testimonial::sole();

        $this->asAdmin()->getJson("/api/testimonials/{$testimonial->testimonial_id}")
            ->assertJsonPath('data.image_url', FakeImageStorage::URL.$testimonial->image_path);

        $this->deleteJson("/api/testimonials/{$testimonial->testimonial_id}")->assertNoContent();

        $this->assertModelMissing($testimonial);
        $this->imageStorage->assertMissing($testimonial->image_file_id);
    }
}
