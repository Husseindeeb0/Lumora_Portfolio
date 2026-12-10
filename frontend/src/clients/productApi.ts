import { api, toFormData } from '../store'
import type { CreateProductRequest, Product, UpdateProductRequest } from '../types/productTypes'
import type { ItemResponse, ListResponse, ReorderRequest } from '../types/sharedTypes'

/** ProductController: the Lumora Collection. */
export const productApi = api.injectEndpoints({
  endpoints: (build) => ({
    getProducts: build.query<Product[], void>({
      query: () => 'products',
      transformResponse: (response: ListResponse<Product>) => response.data,
      providesTags: ['Product'],
    }),
    createProduct: build.mutation<Product, CreateProductRequest>({
      query: (body) => ({ url: 'products', method: 'POST', body: toFormData({ ...body }) }),
      transformResponse: (response: ItemResponse<Product>) => response.data,
      invalidatesTags: ['Product'],
    }),
    updateProduct: build.mutation<Product, UpdateProductRequest>({
      query: ({ product_id, ...body }) => ({
        url: `products/${product_id}`,
        method: 'POST',
        body: toFormData(body, 'PATCH'),
      }),
      transformResponse: (response: ItemResponse<Product>) => response.data,
      invalidatesTags: ['Product'],
    }),
    reorderProducts: build.mutation<Product[], ReorderRequest>({
      query: (body) => ({ url: 'products/order', method: 'PUT', body }),
      transformResponse: (response: ListResponse<Product>) => response.data,
      invalidatesTags: ['Product'],
    }),
    deleteProduct: build.mutation<void, number>({
      query: (productId) => ({ url: `products/${productId}`, method: 'DELETE' }),
      invalidatesTags: ['Product'],
    }),
  }),
})

export const {
  useGetProductsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useReorderProductsMutation,
  useDeleteProductMutation,
} = productApi
