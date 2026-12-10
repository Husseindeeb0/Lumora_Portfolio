import { api, toFormData } from '../store'
import type { ItemResponse, ListResponse, ReorderRequest } from '../types/sharedTypes'
import type {
  CreateSpaServiceRequest,
  SpaService,
  SpaServiceSummary,
  UpdateSpaServiceRequest,
} from '../types/spaServiceTypes'

/** SpaServiceController: the services list, one service's details, add, edit, reorder, delete. */
export const spaServiceApi = api.injectEndpoints({
  endpoints: (build) => ({
    getSpaServices: build.query<SpaServiceSummary[], void>({
      query: () => 'spa-services',
      transformResponse: (response: ListResponse<SpaServiceSummary>) => response.data,
      providesTags: [{ type: 'SpaService', id: 'LIST' }],
    }),
    getSpaService: build.query<SpaService, number>({
      query: (spaServiceId) => `spa-services/${spaServiceId}`,
      transformResponse: (response: ItemResponse<SpaService>) => response.data,
      providesTags: (_result, _error, spaServiceId) => [{ type: 'SpaService', id: spaServiceId }],
    }),
    createSpaService: build.mutation<SpaService, CreateSpaServiceRequest>({
      query: (body) => ({ url: 'spa-services', method: 'POST', body: toFormData({ ...body }) }),
      transformResponse: (response: ItemResponse<SpaService>) => response.data,
      invalidatesTags: [{ type: 'SpaService', id: 'LIST' }],
    }),
    updateSpaService: build.mutation<SpaService, UpdateSpaServiceRequest>({
      query: ({ spa_service_id, ...body }) => ({
        url: `spa-services/${spa_service_id}`,
        method: 'POST',
        body: toFormData(body, 'PATCH'),
      }),
      transformResponse: (response: ItemResponse<SpaService>) => response.data,
      // Gallery images show the service name, so they refresh too.
      invalidatesTags: (_result, _error, { spa_service_id }) => [
        { type: 'SpaService', id: 'LIST' },
        { type: 'SpaService', id: spa_service_id },
        'GalleryImage',
      ],
    }),
    reorderSpaServices: build.mutation<SpaServiceSummary[], ReorderRequest>({
      query: (body) => ({ url: 'spa-services/order', method: 'PUT', body }),
      transformResponse: (response: ListResponse<SpaServiceSummary>) => response.data,
      invalidatesTags: [{ type: 'SpaService', id: 'LIST' }],
    }),
    deleteSpaService: build.mutation<void, number>({
      query: (spaServiceId) => ({ url: `spa-services/${spaServiceId}`, method: 'DELETE' }),
      invalidatesTags: [{ type: 'SpaService', id: 'LIST' }, 'Inquiry'],
    }),
  }),
})

export const {
  useGetSpaServicesQuery,
  useGetSpaServiceQuery,
  useCreateSpaServiceMutation,
  useUpdateSpaServiceMutation,
  useReorderSpaServicesMutation,
  useDeleteSpaServiceMutation,
} = spaServiceApi
