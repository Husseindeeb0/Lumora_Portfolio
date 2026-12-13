import { image, requiredText, type FormErrors } from './sharedValidator'

/** The roles of the live form; "Other" shows a text box for the visitor's own role. */
export const TESTIMONIAL_ROLES = ['Customer', 'Student', 'Trainee', 'Employee', 'Other'] as const

export interface TestimonialForm {
  name: string
  role: string
  customRole: string
  message: string
  rating: number
  image: File | null
}

/** The role that is sent: the visitor's own words when they chose "Other". */
export function testimonialRole(form: TestimonialForm): string {
  return form.role === 'Other' ? form.customRole.trim() : form.role
}

/** Mirrors StoreTestimonialRequest. */
export function validateTestimonial(form: TestimonialForm): FormErrors<TestimonialForm> {
  return {
    name: requiredText(form.name, 'Your name', 100),
    role: form.role === '' ? 'Please select your role.' : undefined,
    customRole: form.role === 'Other' ? requiredText(form.customRole, 'Your role', 100) : undefined,
    message: requiredText(form.message, 'Your testimonial', 2000),
    rating: form.rating >= 1 && form.rating <= 5 ? undefined : 'Please choose a rating.',
    image: image(form.image, 'Your photo', false),
  }
}
