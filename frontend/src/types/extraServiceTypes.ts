/** ExtraServiceResource. */
export interface ExtraService {
  extra_service_id: number
  name: string
}

/** POST /extra-services. */
export interface CreateExtraServiceRequest {
  name: string
}

/** PUT /extra-services/{id}. */
export interface UpdateExtraServiceRequest {
  extra_service_id: number
  name: string
}
