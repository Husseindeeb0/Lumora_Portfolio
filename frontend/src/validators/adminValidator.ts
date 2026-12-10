import type { CreateAdminRequest } from '../types/adminTypes'
import { email, requiredText, type FormErrors } from './sharedValidator'

/** Same as the backend's Password::defaults(): at least 8 characters with letters and numbers. */
function password(value: string): string | undefined {
  if (value.length < 8) {
    return 'The password must be at least 8 characters.'
  }

  return /[a-zA-Z]/.test(value) && /\d/.test(value) ? undefined : 'The password must contain letters and numbers.'
}

/** Mirrors StoreAdminRequest. */
export function validateCreateAdmin(form: CreateAdminRequest): FormErrors<CreateAdminRequest> {
  return {
    name: requiredText(form.name, 'Name', 255),
    email: requiredText(form.email, 'Email', 255) ?? email(form.email),
    password: password(form.password),
  }
}

/** Mirrors UpdateAdminRequest: an empty password means "keep the current one" (it is not sent). */
export function validateUpdateAdmin(form: CreateAdminRequest): FormErrors<CreateAdminRequest> {
  return {
    name: requiredText(form.name, 'Name', 255),
    email: requiredText(form.email, 'Email', 255) ?? email(form.email),
    password: form.password === '' ? undefined : password(form.password),
  }
}
