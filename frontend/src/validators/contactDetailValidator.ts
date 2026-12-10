import type { ContactDetailType } from '../types/contactDetailTypes'
import { email, requiredText } from './sharedValidator'

/** Mirrors StoreContactDetailRequest / UpdateContactDetailRequest: an email must be a valid address. */
export function validateContactDetail(type: ContactDetailType, value: string): string | undefined {
  const label = type === 'email' ? 'Email' : 'Location'

  return requiredText(value, label, 255) ?? (type === 'email' ? email(value) : undefined)
}
