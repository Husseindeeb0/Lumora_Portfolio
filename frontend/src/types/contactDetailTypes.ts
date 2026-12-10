export type ContactDetailType = 'email' | 'location'

/** ContactDetailResource. */
export interface ContactDetail {
  contact_detail_id: number
  type: ContactDetailType
  value: string
  sort_order: number
}

/** POST /contact-details (ContactDetailData). */
export interface CreateContactDetailRequest {
  type: ContactDetailType
  value: string
}

/** PUT /contact-details/{id} (ContactDetailData). */
export interface UpdateContactDetailRequest {
  contact_detail_id: number
  type: ContactDetailType
  value: string
}
