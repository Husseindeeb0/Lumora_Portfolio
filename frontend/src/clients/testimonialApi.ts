import { api } from '../store'
import type { ItemResponse, PaginatedResponse } from '../types/sharedTypes'
import type { Testimonial, TestimonialListParams, UpdateTestimonialRequest } from '../types/testimonialTypes'

/** TestimonialController: moderation in the dashboard (the public form is not used here). */
export const testimonialApi = api.injectEndpoints({
  endpoints: (build) => ({
    getTestimonials: build.query<PaginatedResponse<Testimonial>, TestimonialListParams>({
      query: (params) => ({ url: 'testimonials', params }),
      providesTags: ['Testimonial'],
    }),
    updateTestimonial: build.mutation<Testimonial, UpdateTestimonialRequest>({
      query: ({ testimonial_id, ...body }) => ({ url: `testimonials/${testimonial_id}`, method: 'PATCH', body }),
      transformResponse: (response: ItemResponse<Testimonial>) => response.data,
      invalidatesTags: ['Testimonial'],
    }),
    deleteTestimonial: build.mutation<void, number>({
      query: (testimonialId) => ({ url: `testimonials/${testimonialId}`, method: 'DELETE' }),
      invalidatesTags: ['Testimonial'],
    }),
  }),
})

export const { useGetTestimonialsQuery, useUpdateTestimonialMutation, useDeleteTestimonialMutation } = testimonialApi
