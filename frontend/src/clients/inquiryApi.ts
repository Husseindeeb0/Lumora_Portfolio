import { api } from '../store'
import type { Inquiry, InquiryListParams, UpdateInquiryRequest } from '../types/inquiryTypes'
import type { ItemResponse, PaginatedResponse } from '../types/sharedTypes'

/** InquiryController: the contact form messages ("Contacts" in the sidebar). */
export const inquiryApi = api.injectEndpoints({
  endpoints: (build) => ({
    getInquiries: build.query<PaginatedResponse<Inquiry>, InquiryListParams>({
      query: (params) => ({ url: 'inquiries', params }),
      providesTags: ['Inquiry'],
    }),
    updateInquiry: build.mutation<Inquiry, UpdateInquiryRequest>({
      query: ({ inquiry_id, ...body }) => ({ url: `inquiries/${inquiry_id}`, method: 'PATCH', body }),
      transformResponse: (response: ItemResponse<Inquiry>) => response.data,
      // Also refreshes the unread badge in the sidebar and the dashboard counters.
      invalidatesTags: ['Inquiry'],
    }),
    deleteInquiry: build.mutation<void, number>({
      query: (inquiryId) => ({ url: `inquiries/${inquiryId}`, method: 'DELETE' }),
      invalidatesTags: ['Inquiry'],
    }),
  }),
})

export const { useGetInquiriesQuery, useUpdateInquiryMutation, useDeleteInquiryMutation } = inquiryApi
