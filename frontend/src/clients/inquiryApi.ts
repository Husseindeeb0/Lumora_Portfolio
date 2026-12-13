import { api } from '../store'
import type { CreateInquiryRequest, Inquiry, InquiryListParams, UpdateInquiryRequest } from '../types/inquiryTypes'
import type { ItemResponse, PaginatedResponse } from '../types/sharedTypes'

/** InquiryController: the public contact form and its messages in the dashboard ("Contacts" in the sidebar). */
export const inquiryApi = api.injectEndpoints({
  endpoints: (build) => ({
    getInquiries: build.query<PaginatedResponse<Inquiry>, InquiryListParams>({
      query: (params) => ({ url: 'inquiries', params }),
      providesTags: ['Inquiry'],
    }),
    /** Public. The answer never echoes the message back. */
    createInquiry: build.mutation<void, CreateInquiryRequest>({
      query: (body) => ({ url: 'inquiries', method: 'POST', body }),
      invalidatesTags: ['Inquiry'],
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

export const { useGetInquiriesQuery, useCreateInquiryMutation, useUpdateInquiryMutation, useDeleteInquiryMutation } =
  inquiryApi
