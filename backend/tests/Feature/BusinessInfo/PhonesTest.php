<?php

namespace Tests\Feature\BusinessInfo;

use App\Features\Admins\Models\Admin;
use App\Features\BusinessInfo\Models\Phone;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PhonesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->actingAs(Admin::factory()->create(), 'web');
    }

    private function addPhone(string $number, ?bool $isPrimary = null): int
    {
        $data = ['number' => $number];

        if ($isPrimary !== null) {
            $data['is_primary'] = $isPrimary;
        }

        return $this->postJson('/api/phones', $data)->assertCreated()->json('data.phone_id');
    }

    /**
     * @return list<int>
     */
    private function primaryIds(): array
    {
        return Phone::query()->where('is_primary', true)->pluck('phone_id')->all();
    }

    public function test_guests_cannot_manage_phones(): void
    {
        auth()->guard('web')->logout();

        $this->getJson('/api/phones')->assertUnauthorized();
        $this->postJson('/api/phones', ['number' => '+961 70 123 456'])->assertUnauthorized();
    }

    public function test_the_first_phone_becomes_primary_and_new_ones_go_to_the_end(): void
    {
        $first = $this->addPhone('+961 70 123 456');
        $second = $this->addPhone('+961 71 000 000');

        $this->assertSame([$first], $this->primaryIds());

        $this->getJson('/api/phones')
            ->assertOk()
            ->assertJsonPath('data.0.phone_id', $first)
            ->assertJsonPath('data.1.phone_id', $second)
            ->assertJsonPath('data.1.sort_order', 2);
    }

    public function test_marking_a_phone_as_primary_unmarks_the_old_one(): void
    {
        $this->addPhone('+961 70 123 456');
        $second = $this->addPhone('+961 71 000 000', isPrimary: true);
        $this->assertSame([$second], $this->primaryIds());

        $third = $this->addPhone('+961 76 111 222');
        $this->putJson("/api/phones/{$third}", ['number' => '+961 76 111 222', 'is_primary' => true])
            ->assertOk()
            ->assertJsonPath('data.is_primary', true);

        $this->assertSame([$third], $this->primaryIds());
    }

    public function test_the_primary_phone_cannot_simply_be_unmarked(): void
    {
        $first = $this->addPhone('+961 70 123 456');

        $this->putJson("/api/phones/{$first}", ['number' => '+961 70 123 456', 'is_primary' => false])
            ->assertConflict()
            ->assertJsonPath('message', 'One phone must be primary. Mark another phone as primary instead.');
    }

    public function test_editing_the_number_keeps_the_primary_state(): void
    {
        $first = $this->addPhone('+961 70 123 456');

        $this->putJson("/api/phones/{$first}", ['number' => '+961 70 999 999'])
            ->assertOk()
            ->assertJsonPath('data.number', '+961 70 999 999')
            ->assertJsonPath('data.is_primary', true);
    }

    public function test_deleting_the_primary_phone_makes_the_first_remaining_one_primary(): void
    {
        $first = $this->addPhone('+961 70 123 456');
        $second = $this->addPhone('+961 71 000 000');
        $third = $this->addPhone('+961 76 111 222');
        $this->putJson('/api/phones/order', ['ids' => [$first, $third, $second]])->assertOk();

        $this->deleteJson("/api/phones/{$first}")->assertNoContent();

        $this->assertSame([$third], $this->primaryIds());
    }

    public function test_numbers_are_validated_and_unique(): void
    {
        $this->addPhone('+961 70 123 456');

        $this->postJson('/api/phones', ['number' => 'call me'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['number' => 'only digits']);

        $this->postJson('/api/phones', ['number' => '+961 70 123 456'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['number']);
    }

    public function test_reorder_needs_every_phone_exactly_once(): void
    {
        $first = $this->addPhone('+961 70 123 456');
        $second = $this->addPhone('+961 71 000 000');

        $this->putJson('/api/phones/order', ['ids' => [$second]])->assertJsonValidationErrors(['ids']);
        $this->putJson('/api/phones/order', ['ids' => [$second, $second]])->assertJsonValidationErrors(['ids.0']);
        $this->putJson('/api/phones/order', ['ids' => [$second, 999]])->assertJsonValidationErrors(['ids.1']);

        $this->putJson('/api/phones/order', ['ids' => [$second, $first]])
            ->assertOk()
            ->assertJsonPath('data.0.phone_id', $second)
            ->assertJsonPath('data.1.phone_id', $first);
    }
}
