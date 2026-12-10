import { api, toFormData } from '../store'
import type { CreateGalleryImageRequest, GalleryImage } from '../types/galleryImageTypes'
import type { ItemResponse, ListResponse } from '../types/sharedTypes'

/** GalleryImageController: every gallery image with its service, add one, delete one. */
export const galleryImageApi = api.injectEndpoints({
  endpoints: (build) => ({
    getGalleryImages: build.query<GalleryImage[], void>({
      query: () => 'gallery-images',
      transformResponse: (response: ListResponse<GalleryImage>) => response.data,
      providesTags: ['GalleryImage'],
    }),
    createGalleryImage: build.mutation<GalleryImage, CreateGalleryImageRequest>({
      query: (body) => ({ url: 'gallery-images', method: 'POST', body: toFormData({ ...body }) }),
      transformResponse: (response: ItemResponse<GalleryImage>) => response.data,
      invalidatesTags: ['GalleryImage'],
    }),
    deleteGalleryImage: build.mutation<void, number>({
      query: (galleryImageId) => ({ url: `gallery-images/${galleryImageId}`, method: 'DELETE' }),
      invalidatesTags: ['GalleryImage'],
    }),
  }),
})

export const { useGetGalleryImagesQuery, useCreateGalleryImageMutation, useDeleteGalleryImageMutation } =
  galleryImageApi
