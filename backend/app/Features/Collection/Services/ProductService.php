<?php

namespace App\Features\Collection\Services;

use App\Features\Collection\DTOs\CreateProductData;
use App\Features\Collection\DTOs\UpdateProductData;
use App\Features\Collection\Models\Product;
use App\Integrations\Images\DTOs\StoredImage;
use App\Integrations\Images\Enums\ImageProfile;
use App\Integrations\Images\Services\ImageService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

/**
 * The Lumora Collection: products with an optional price and one image, in the admin's order.
 */
class ProductService
{
    private const IMAGE_FOLDER = 'collection';

    public function __construct(
        private readonly ImageService $images,
    ) {}

    /**
     * @return Collection<int, Product>
     */
    public function getProducts(): Collection
    {
        return Product::query()->orderBy('sort_order')->get();
    }

    /**
     * The new product goes to the end of the list.
     */
    public function createProduct(CreateProductData $data): Product
    {
        $product = new Product([
            'name' => $data->name,
            'description' => $data->description,
            'price' => $data->price,
        ]);

        $this->images->replace($data->image, ImageProfile::Standard, self::IMAGE_FOLDER, null, function (StoredImage $stored) use ($product) {
            $product->image_path = $stored->path;
            $product->image_file_id = $stored->fileId;
            $product->sort_order = (int) Product::query()->max('sort_order') + 1;
            $product->save();
        });

        return $product;
    }

    /**
     * Only what was sent changes.
     */
    public function updateProduct(Product $product, UpdateProductData $data): Product
    {
        $product->fill($data->fields);
        $image = $data->images['image'] ?? null;

        if ($image === null) {
            $product->save();

            return $product;
        }

        $this->images->replace($image, ImageProfile::Standard, self::IMAGE_FOLDER, $product->image_file_id, function (StoredImage $stored) use ($product) {
            $product->image_path = $stored->path;
            $product->image_file_id = $stored->fileId;
            $product->save();
        });

        return $product;
    }

    /**
     * @param  list<int>  $ids  Every product ID, in the new order.
     * @return Collection<int, Product>
     */
    public function reorderProducts(array $ids): Collection
    {
        DB::transaction(function () use ($ids) {
            foreach ($ids as $index => $id) {
                Product::query()->whereKey($id)->update(['sort_order' => $index + 1]);
            }
        });

        return $this->getProducts();
    }

    public function deleteProduct(Product $product): void
    {
        DB::transaction(function () use ($product) {
            $product->delete();
            $this->images->delete($product->image_file_id);
        });
    }
}
