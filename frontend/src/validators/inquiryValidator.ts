import { email, requiredText, type FormErrors } from './sharedValidator'

export interface InquiryForm {
  name: string
  email: string
  countryCode: string
  phone: string
  spaServiceId: number | null
  message: string
}

/** Mirrors StoreInquiryRequest (same patterns for the country code and the phone). */
export function validateInquiry(form: InquiryForm): FormErrors<InquiryForm> {
  return {
    name: requiredText(form.name, 'Name', 100),
    email: requiredText(form.email, 'Email', 255) ?? email(form.email),
    countryCode: /^\+[0-9]{1,4}$/.test(form.countryCode) ? undefined : 'Please choose your country.',
    phone: /^[0-9 -]{6,20}$/.test(form.phone.trim())
      ? undefined
      : 'Phone number must be 6 to 20 digits (spaces and dashes are allowed).',
    message: requiredText(form.message, 'Message', 2000),
  }
}
