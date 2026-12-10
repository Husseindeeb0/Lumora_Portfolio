import { api, toFormData } from '../store'
import type { PageBanner, UpdatePageBannerRequest } from '../types/pageBannerTypes'
import type { ItemResponse, ListResponse } from '../types/sharedTypes'

/** PageBannerController: the four page banners, changed by key. */
export const pageBannerApi = api.injectEndpoints({
  endpoints: (build) => ({
    getPageBanners: build.query<PageBanner[], void>({
      query: () => 'page-banners',
      transformResponse: (response: ListResponse<PageBanner>) => response.data,
      providesTags: ['PageBanner'],
    }),
    updatePageBanner: build.mutation<PageBanner, UpdatePageBannerRequest>({
      query: ({ key, image }) => ({
        url: `page-banners/${key}`,
        method: 'POST',
        body: toFormData({ image }, 'PATCH'),
      }),
      transformResponse: (response: ItemResponse<PageBanner>) => response.data,
      invalidatesTags: ['PageBanner'],
    }),
  }),
})

export const { useGetPageBannersQuery, useUpdatePageBannerMutation } = pageBannerApi
