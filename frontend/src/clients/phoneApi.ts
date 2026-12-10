import { api } from '../store'
import type { CreatePhoneRequest, Phone, UpdatePhoneRequest } from '../types/phoneTypes'
import type { ItemResponse, ListResponse, ReorderRequest } from '../types/sharedTypes'

/** PhoneController: phone numbers; exactly one is primary. */
export const phoneApi = api.injectEndpoints({
  endpoints: (build) => ({
    getPhones: build.query<Phone[], void>({
      query: () => 'phones',
      transformResponse: (response: ListResponse<Phone>) => response.data,
      providesTags: ['Phone'],
    }),
    createPhone: build.mutation<Phone, CreatePhoneRequest>({
      query: (body) => ({ url: 'phones', method: 'POST', body }),
      transformResponse: (response: ItemResponse<Phone>) => response.data,
      invalidatesTags: ['Phone'],
    }),
    updatePhone: build.mutation<Phone, UpdatePhoneRequest>({
      query: ({ phone_id, ...body }) => ({ url: `phones/${phone_id}`, method: 'PUT', body }),
      transformResponse: (response: ItemResponse<Phone>) => response.data,
      invalidatesTags: ['Phone'],
    }),
    reorderPhones: build.mutation<Phone[], ReorderRequest>({
      query: (body) => ({ url: 'phones/order', method: 'PUT', body }),
      transformResponse: (response: ListResponse<Phone>) => response.data,
      invalidatesTags: ['Phone'],
    }),
    deletePhone: build.mutation<void, number>({
      query: (phoneId) => ({ url: `phones/${phoneId}`, method: 'DELETE' }),
      invalidatesTags: ['Phone'],
    }),
  }),
})

export const {
  useGetPhonesQuery,
  useCreatePhoneMutation,
  useUpdatePhoneMutation,
  useReorderPhonesMutation,
  useDeletePhoneMutation,
} = phoneApi
