import { api, toFormData } from '../store'
import type { ItemResponse, PaginatedResponse } from '../types/sharedTypes'
import type {
  CreateTestimonialRequest,
  Testimonial,
  TestimonialListParams,
  UpdateTestimonialRequest,
} from '../types/testimonialTypes'

/** TestimonialController: the public "Share Your Experience" form and the moderation in the dashboard. */
export const testimonialApi = api.injectEndpoints({
  endpoints: (build) => ({
    getTestimonials: build.query<PaginatedResponse<Testimonial>, TestimonialListParams>({
      query: (params) => ({ url: 'testimonials', params }),
      providesTags: ['Testimonial'],
    }),
    /** Public. The answer never echoes the testimonial back, so there is nothing to read from it. */
    createTestimonial: build.mutation<void, CreateTestimonialRequest>({
      query: (body) => ({ url: 'testimonials', method: 'POST', body: toFormData({ ...body }) }),
      // A new pending testimonial changes the dashboard list and counters (when an admin has them open).
      invalidatesTags: ['Testimonial'],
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

export const {
  useGetTestimonialsQuery,
  useCreateTestimonialMutation,
  useUpdateTestimonialMutation,
  useDeleteTestimonialMutation,
} = testimonialApi
