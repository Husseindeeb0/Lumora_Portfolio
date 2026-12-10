/** The TestimonialStatus enum of the backend. */
export const TESTIMONIAL_STATUSES = ['pending', 'approved', 'rejected'] as const

export type TestimonialStatus = (typeof TESTIMONIAL_STATUSES)[number]

/** TestimonialResource. */
export interface Testimonial {
  testimonial_id: number
  name: string
  role: string
  message: string
  rating: number
  status: TestimonialStatus
  image_url: string | null
  created_at: string
}

/** GET /testimonials query (IndexTestimonialRequest). */
export interface TestimonialListParams {
  page?: number
  status?: TestimonialStatus
}

/** PATCH /testimonials/{id} (UpdateTestimonialRequest). */
export interface UpdateTestimonialRequest {
  testimonial_id: number
  status: TestimonialStatus
}
