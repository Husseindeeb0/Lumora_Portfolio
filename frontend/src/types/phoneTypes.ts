/** PhoneResource. */
export interface Phone {
  phone_id: number
  number: string
  is_primary: boolean
  sort_order: number
}

/** POST /phones (PhoneData). */
export interface CreatePhoneRequest {
  number: string
  is_primary?: boolean
}

/** PUT /phones/{id} (PhoneData). */
export interface UpdatePhoneRequest {
  phone_id: number
  number: string
  is_primary?: boolean
}
