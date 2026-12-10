/** ServiceBenefitResource. */
export interface ServiceBenefit {
  service_benefit_id: number
  text: string
  sort_order: number
}

/** POST /spa-services/{id}/benefits (ServiceBenefitData). */
export interface CreateServiceBenefitRequest {
  spa_service_id: number
  text: string
}

/** PATCH /spa-services/{id}/benefits/{benefitId} (ServiceBenefitData). */
export interface UpdateServiceBenefitRequest {
  spa_service_id: number
  service_benefit_id: number
  text: string
}

/** DELETE /spa-services/{id}/benefits/{benefitId}. */
export interface DeleteServiceBenefitRequest {
  spa_service_id: number
  service_benefit_id: number
}

/** PUT /spa-services/{id}/benefits/order. */
export interface ReorderServiceBenefitsRequest {
  spa_service_id: number
  ids: number[]
}
