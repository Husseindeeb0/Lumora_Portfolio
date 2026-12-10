/** WorkStepResource. */
export interface WorkStep {
  work_step_id: number
  title: string
  description: string
  image_url: string | null
  sort_order: number
}

/** PUT /work-steps/{id} (UpdateWorkStepData). Leave the image out to keep it. */
export interface UpdateWorkStepRequest {
  work_step_id: number
  title: string
  description: string
  image?: File
}
