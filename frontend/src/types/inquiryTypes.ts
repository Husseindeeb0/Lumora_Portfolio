/** InquiryResource. */
export interface Inquiry {
  inquiry_id: number
  name: string
  email: string
  country_code: string
  phone: string
  spa_service: { spa_service_id: number; name: string } | null
  message: string
  is_read: boolean
  created_at: string
}

/** GET /inquiries query (IndexInquiryRequest). */
export interface InquiryListParams {
  page?: number
  is_read?: boolean
  name?: string
}

/** PATCH /inquiries/{id} (UpdateInquiryRequest). */
export interface UpdateInquiryRequest {
  inquiry_id: number
  is_read: boolean
}

/** POST /inquiries (StoreInquiryRequest), the public contact form. */
export interface CreateInquiryRequest {
  name: string
  email: string
  country_code: string
  phone: string
  spa_service_id: number | null
  message: string
  /** Honeypot: hidden from people, so only bots fill it (the backend then saves nothing). */
  website: string
}
