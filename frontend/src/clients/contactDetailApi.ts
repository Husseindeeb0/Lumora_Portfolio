import { api } from '../store'
import type { ContactDetail, CreateContactDetailRequest, UpdateContactDetailRequest } from '../types/contactDetailTypes'
import type { ItemResponse, ListResponse, ReorderRequest } from '../types/sharedTypes'

/** ContactDetailController: emails and locations. */
export const contactDetailApi = api.injectEndpoints({
  endpoints: (build) => ({
    getContactDetails: build.query<ContactDetail[], void>({
      query: () => 'contact-details',
      transformResponse: (response: ListResponse<ContactDetail>) => response.data,
      providesTags: ['ContactDetail'],
    }),
    createContactDetail: build.mutation<ContactDetail, CreateContactDetailRequest>({
      query: (body) => ({ url: 'contact-details', method: 'POST', body }),
      transformResponse: (response: ItemResponse<ContactDetail>) => response.data,
      invalidatesTags: ['ContactDetail'],
    }),
    updateContactDetail: build.mutation<ContactDetail, UpdateContactDetailRequest>({
      query: ({ contact_detail_id, ...body }) => ({ url: `contact-details/${contact_detail_id}`, method: 'PUT', body }),
      transformResponse: (response: ItemResponse<ContactDetail>) => response.data,
      invalidatesTags: ['ContactDetail'],
    }),
    reorderContactDetails: build.mutation<ContactDetail[], ReorderRequest>({
      query: (body) => ({ url: 'contact-details/order', method: 'PUT', body }),
      transformResponse: (response: ListResponse<ContactDetail>) => response.data,
      invalidatesTags: ['ContactDetail'],
    }),
    deleteContactDetail: build.mutation<void, number>({
      query: (contactDetailId) => ({ url: `contact-details/${contactDetailId}`, method: 'DELETE' }),
      invalidatesTags: ['ContactDetail'],
    }),
  }),
})

export const {
  useGetContactDetailsQuery,
  useCreateContactDetailMutation,
  useUpdateContactDetailMutation,
  useReorderContactDetailsMutation,
  useDeleteContactDetailMutation,
} = contactDetailApi
