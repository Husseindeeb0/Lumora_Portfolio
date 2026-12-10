<?php

namespace App\Features\Collection\Controllers;

use App\Features\Collection\DTOs\CreateProductData;
use App\Features\Collection\DTOs\UpdateProductData;
use App\Features\Collection\Models\Product;
use App\Features\Collection\Requests\ReorderProductsRequest;
use App\Features\Collection\Requests\StoreProductRequest;
use App\Features\Collection\Requests\UpdateProductRequest;
use App\Features\Collection\Resources\ProductResource;
use App\Features\Collection\Services\ProductService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

/**
 * Public: all products in order (no pagination). Admin: add, edit, reorder, delete.
 */
class ProductController
{
    public function __construct(
        private readonly ProductService $productService,
    ) {}

    public function index(): AnonymousResourceCollection
    {
        return ProductResource::collection($this->productService->getProducts());
    }

    public function store(StoreProductRequest $request): JsonResponse
    {
        $product = $this->productService->createProduct(CreateProductData::fromRequest($request));

        return (new ProductResource($product))->response()->setStatusCode(201);
    }

    /**
     * PATCH. With an image it is sent as POST with _method=PATCH.
     */
    public function update(UpdateProductRequest $request, Product $product): ProductResource
    {
        return new ProductResource($this->productService->updateProduct($product, UpdateProductData::fromRequest($request)));
    }

    public function destroy(Product $product): Response
    {
        $this->productService->deleteProduct($product);

        return response()->noContent();
    }

    /**
     * Not one of Laravel's resource names: saves a new order for the whole list.
     */
    public function reorder(ReorderProductsRequest $request): AnonymousResourceCollection
    {
        return ProductResource::collection($this->productService->reorderProducts($request->validated('ids')));
    }
}
