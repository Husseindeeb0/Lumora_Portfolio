import { api } from '../store'
import type { CreateExtraServiceRequest, ExtraService, UpdateExtraServiceRequest } from '../types/extraServiceTypes'
import type { ItemResponse, ListResponse } from '../types/sharedTypes'

/** ExtraServiceController: the extra services list of the homepage. */
export const extraServiceApi = api.injectEndpoints({
  endpoints: (build) => ({
    getExtraServices: build.query<ExtraService[], void>({
      query: () => 'extra-services',
      transformResponse: (response: ListResponse<ExtraService>) => response.data,
      providesTags: ['ExtraService'],
    }),
    createExtraService: build.mutation<ExtraService, CreateExtraServiceRequest>({
      query: (body) => ({ url: 'extra-services', method: 'POST', body }),
      transformResponse: (response: ItemResponse<ExtraService>) => response.data,
      invalidatesTags: ['ExtraService'],
    }),
    updateExtraService: build.mutation<ExtraService, UpdateExtraServiceRequest>({
      query: ({ extra_service_id, ...body }) => ({ url: `extra-services/${extra_service_id}`, method: 'PUT', body }),
      transformResponse: (response: ItemResponse<ExtraService>) => response.data,
      invalidatesTags: ['ExtraService'],
    }),
    deleteExtraService: build.mutation<void, number>({
      query: (extraServiceId) => ({ url: `extra-services/${extraServiceId}`, method: 'DELETE' }),
      invalidatesTags: ['ExtraService'],
    }),
  }),
})

export const {
  useGetExtraServicesQuery,
  useCreateExtraServiceMutation,
  useUpdateExtraServiceMutation,
  useDeleteExtraServiceMutation,
} = extraServiceApi
