import { api, toFormData } from '../store'
import type { HomeContent, UpdateHomeContentRequest } from '../types/homeContentTypes'
import type { ItemResponse } from '../types/sharedTypes'

/** HomeContentController: about, mission, vision, services section title and two images. */
export const homeContentApi = api.injectEndpoints({
  endpoints: (build) => ({
    getHomeContent: build.query<HomeContent, void>({
      query: () => 'home-content',
      transformResponse: (response: ItemResponse<HomeContent>) => response.data,
      providesTags: ['HomeContent'],
    }),
    updateHomeContent: build.mutation<HomeContent, UpdateHomeContentRequest>({
      query: (body) => ({ url: 'home-content', method: 'POST', body: toFormData({ ...body }, 'PATCH') }),
      transformResponse: (response: ItemResponse<HomeContent>) => response.data,
      invalidatesTags: ['HomeContent'],
    }),
  }),
})

export const { useGetHomeContentQuery, useUpdateHomeContentMutation } = homeContentApi
