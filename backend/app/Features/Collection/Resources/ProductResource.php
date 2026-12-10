<?php

namespace App\Features\Collection\Resources;

use App\Features\Collection\Models\Product;
use App\Integrations\Images\Services\ImageService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * price is a string like "25.00", or null for "Price on Request".
 *
 * @mixin Product
 */
class ProductResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'product_id' => $this->product_id,
            'name' => $this->name,
            'description' => $this->description,
            'price' => $this->price,
            'image_url' => resolve(ImageService::class)->url($this->image_path),
            'sort_order' => $this->sort_order,
        ];
    }
}
