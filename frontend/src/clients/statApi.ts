import { api } from '../store'
import type { ListResponse } from '../types/sharedTypes'
import type { Stat, UpdateStatsRequest } from '../types/statTypes'

/** StatController: the four predefined numbers, saved together. */
export const statApi = api.injectEndpoints({
  endpoints: (build) => ({
    getStats: build.query<Stat[], void>({
      query: () => 'stats',
      transformResponse: (response: ListResponse<Stat>) => response.data,
      providesTags: ['Stat'],
    }),
    updateStats: build.mutation<Stat[], UpdateStatsRequest>({
      query: (body) => ({ url: 'stats', method: 'PUT', body }),
      transformResponse: (response: ListResponse<Stat>) => response.data,
      invalidatesTags: ['Stat'],
    }),
  }),
})

export const { useGetStatsQuery, useUpdateStatsMutation } = statApi
