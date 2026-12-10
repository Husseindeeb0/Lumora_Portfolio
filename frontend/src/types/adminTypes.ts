/** AdminResource. */
export interface Admin {
  admin_id: number
  name: string
  email: string
  created_at: string
}

/** POST /admins (CreateAdminData). */
export interface CreateAdminRequest {
  name: string
  email: string
  password: string
}

/** PATCH /admins/{id} (UpdateAdminData): only the fields sent change; leave password out to keep it. */
export interface UpdateAdminRequest {
  admin_id: number
  name?: string
  email?: string
  password?: string
}
