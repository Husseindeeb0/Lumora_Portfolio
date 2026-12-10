import { api } from '../store'
import type {
  CreateServiceBenefitRequest,
  DeleteServiceBenefitRequest,
  ReorderServiceBenefitsRequest,
  ServiceBenefit,
  UpdateServiceBenefitRequest,
} from '../types/serviceBenefitTypes'
import type { ItemResponse, ListResponse } from '../types/sharedTypes'

/**
 * ServiceBenefitController: the benefits of one service. The service's details (getSpaService) include
 * its benefits, so every change here refreshes that service.
 */
export const serviceBenefitApi = api.injectEndpoints({
  endpoints: (build) => ({
    createServiceBenefit: build.mutation<ServiceBenefit, CreateServiceBenefitRequest>({
      query: ({ spa_service_id, ...body }) => ({ url: `spa-services/${spa_service_id}/benefits`, method: 'POST', body }),
      transformResponse: (response: ItemResponse<ServiceBenefit>) => response.data,
      invalidatesTags: (_result, _error, { spa_service_id }) => [{ type: 'SpaService', id: spa_service_id }],
    }),
    updateServiceBenefit: build.mutation<ServiceBenefit, UpdateServiceBenefitRequest>({
      query: ({ spa_service_id, service_benefit_id, ...body }) => ({
        url: `spa-services/${spa_service_id}/benefits/${service_benefit_id}`,
        method: 'PATCH',
        body,
      }),
      transformResponse: (response: ItemResponse<ServiceBenefit>) => response.data,
      invalidatesTags: (_result, _error, { spa_service_id }) => [{ type: 'SpaService', id: spa_service_id }],
    }),
    reorderServiceBenefits: build.mutation<ServiceBenefit[], ReorderServiceBenefitsRequest>({
      query: ({ spa_service_id, ...body }) => ({
        url: `spa-services/${spa_service_id}/benefits/order`,
        method: 'PUT',
        body,
      }),
      transformResponse: (response: ListResponse<ServiceBenefit>) => response.data,
      invalidatesTags: (_result, _error, { spa_service_id }) => [{ type: 'SpaService', id: spa_service_id }],
    }),
    deleteServiceBenefit: build.mutation<void, DeleteServiceBenefitRequest>({
      query: ({ spa_service_id, service_benefit_id }) => ({
        url: `spa-services/${spa_service_id}/benefits/${service_benefit_id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, { spa_service_id }) => [{ type: 'SpaService', id: spa_service_id }],
    }),
  }),
})

export const {
  useCreateServiceBenefitMutation,
  useUpdateServiceBenefitMutation,
  useReorderServiceBenefitsMutation,
  useDeleteServiceBenefitMutation,
} = serviceBenefitApi
