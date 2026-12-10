/** ProductResource. price is like "25.00", or null for "Price on Request". */
export interface Product {
  product_id: number
  name: string
  description: string
  price: string | null
  image_url: string
  sort_order: number
}

/** POST /products (CreateProductData). */
export interface CreateProductRequest {
  name: string
  description: string
  price: string | null
  image: File
}

/** PATCH /products/{id} (UpdateProductData): only the fields sent change; price null = "Price on Request". */
export interface UpdateProductRequest {
  product_id: number
  name?: string
  description?: string
  price?: string | null
  image?: File
}
