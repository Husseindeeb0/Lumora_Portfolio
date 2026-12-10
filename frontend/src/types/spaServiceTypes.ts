import type { ServiceBenefit } from './serviceBenefitTypes'

/** SpaServiceSummaryResource: one row of the list. */
export interface SpaServiceSummary {
  spa_service_id: number
  name: string
  short_description: string
  main_image_url: string
  sort_order: number
}

/** SpaServiceResource: one service with all its details. */
export interface SpaService extends SpaServiceSummary {
  long_description: string | null
  side_image_url: string
  benefits?: ServiceBenefit[]
}

/** POST /spa-services (CreateSpaServiceData). Both images are required. */
export interface CreateSpaServiceRequest {
  name: string
  short_description: string
  long_description?: string | null
  main_image: File
  side_image: File
}

/** PATCH /spa-services/{id} (UpdateSpaServiceData): only the fields sent change. */
export interface UpdateSpaServiceRequest {
  spa_service_id: number
  name?: string
  short_description?: string
  long_description?: string | null
  main_image?: File
  side_image?: File
}
