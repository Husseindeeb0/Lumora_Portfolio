<?php

namespace Tests\Feature\Collection;

use App\Features\Admins\Models\Admin;
use App\Features\Collection\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Fakes\FakeImageStorage;
use Tests\TestCase;

class CollectionTest extends TestCase
{
    use RefreshDatabase;

    private function asAdmin(): self
    {
        return $this->actingAs(Admin::factory()->create(), 'web');
    }

    /**
     * @param  array<string, mixed>  $overrides
     */
    private function addProduct(string $name, array $overrides = []): Product
    {
        $id = $this->post('/api/products', [
            'name' => $name,
            'description' => "{$name} description",
            'image' => $this->fakeImage(),
            ...$overrides,
        ], ['Accept' => 'application/json'])
            ->assertCreated()
            ->json('data.product_id');

        return Product::findOrFail($id);
    }

    public function test_guests_can_see_products_but_not_manage_them(): void
    {
        $this->getJson('/api/products')->assertOk()->assertJsonCount(0, 'data');
        $this->postJson('/api/products', [])->assertUnauthorized();
        $this->putJson('/api/products/order', [])->assertUnauthorized();
        $this->patchJson('/api/products/1', [])->assertUnauthorized();
        $this->deleteJson('/api/products/1')->assertUnauthorized();
    }

    public function test_products_are_listed_in_order_and_the_price_is_optional(): void
    {
        $this->asAdmin();
        $bags = $this->addProduct('Bags');
        $this->addProduct('Skin Care', ['price' => '25.5']);

        $this->assertStringStartsWith('/lumora-images/collection/', $bags->image_path);

        $this->getJson('/api/products')
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Bags')
            ->assertJsonPath('data.0.price', null)
            ->assertJsonPath('data.1.price', '25.50')
            ->assertJsonPath('data.0.image_url', FakeImageStorage::URL.$bags->image_path);
    }

    public function test_name_description_and_image_are_required(): void
    {
        $this->asAdmin()
            ->post('/api/products', ['price' => -1], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'description', 'image', 'price']);
    }

    public function test_patch_changes_only_what_was_sent_and_null_clears_the_price(): void
    {
        $this->asAdmin();
        $product = $this->addProduct('Bags', ['price' => '10']);
        $oldFileId = $product->image_file_id;

        $this->patchJson("/api/products/{$product->product_id}", ['description' => 'New text'])
            ->assertOk()
            ->assertJsonPath('data.name', 'Bags')
            ->assertJsonPath('data.price', '10.00');

        $this->patchJson("/api/products/{$product->product_id}", ['price' => null])
            ->assertOk()
            ->assertJsonPath('data.price', null)
            ->assertJsonPath('data.description', 'New text');

        $this->post("/api/products/{$product->product_id}", ['_method' => 'PATCH', 'image' => $this->fakeImage()], ['Accept' => 'application/json'])
            ->assertOk();
        $this->imageStorage->assertMissing($oldFileId);
        $this->imageStorage->assertExists($product->refresh()->image_file_id);
    }

    public function test_reorder_products(): void
    {
        $this->asAdmin();
        $first = $this->addProduct('Bags');
        $second = $this->addProduct('Skin Care');

        $this->putJson('/api/products/order', ['ids' => [$second->product_id, $first->product_id]])
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Skin Care');

        $this->putJson('/api/products/order', ['ids' => [$first->product_id]])
            ->assertJsonValidationErrors(['ids']);
    }

    public function test_delete_removes_the_product_and_its_image(): void
    {
        $this->asAdmin();
        $product = $this->addProduct('Bags');

        $this->deleteJson("/api/products/{$product->product_id}")->assertNoContent();

        $this->assertModelMissing($product);
        $this->imageStorage->assertMissing($product->image_file_id);
    }
}
