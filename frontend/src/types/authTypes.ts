import type { Admin } from './adminTypes'

/** POST /auth/login (LoginRequest). */
export interface LoginRequest {
  email: string
  password: string
  remember?: boolean
}

/** The logged-in admin (AdminResource). */
export type CurrentAdmin = Admin
