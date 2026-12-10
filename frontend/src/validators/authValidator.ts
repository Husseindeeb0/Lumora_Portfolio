import type { LoginRequest } from '../types/authTypes'
import { email, requiredText, type FormErrors } from './sharedValidator'

/** Mirrors LoginRequest. */
export function validateLogin(form: LoginRequest): FormErrors<LoginRequest> {
  return {
    email: requiredText(form.email, 'Email', 255) ?? email(form.email),
    password: requiredText(form.password, 'Password', 255),
  }
}
