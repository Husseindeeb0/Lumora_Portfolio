import { image, requiredText, type FormErrors } from './sharedValidator'

export interface WorkStepForm {
  title: string
  description: string
  image: File | null
}

/** Mirrors UpdateWorkStepRequest. */
export function validateWorkStep(form: WorkStepForm): FormErrors<WorkStepForm> {
  return {
    title: requiredText(form.title, 'Step title', 255),
    description: requiredText(form.description, 'Description', 1000),
    image: image(form.image, 'Image', false),
  }
}
