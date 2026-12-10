import { requiredText } from './sharedValidator'

/** Mirrors StorePhoneRequest / UpdatePhoneRequest. */
export function validatePhone(number: string): string | undefined {
  return (
    requiredText(number, 'Phone number', 30) ??
    (/^\+?[0-9 ()-]{6,30}$/.test(number.trim())
      ? undefined
      : 'The number may contain only digits, spaces, brackets, dashes and a leading +.')
  )
}
