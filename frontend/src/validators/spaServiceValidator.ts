import { image, optionalText, requiredText, type FormErrors } from './sharedValidator'

export interface SpaServiceForm {
  name: string
  short_description: string
  long_description: string
  main_image: File | null
  side_image: File | null
}

/** Mirrors StoreSpaServiceRequest (images required) and UpdateSpaServiceRequest (images optional). */
export function validateSpaService(form: SpaServiceForm, isNew: boolean): FormErrors<SpaServiceForm> {
  return {
    name: requiredText(form.name, 'Service name', 100),
    short_description: requiredText(form.short_description, 'Description', 500),
    long_description: optionalText(form.long_description, 'Long description', 5000),
    main_image: image(form.main_image, 'Main image', isNew),
    side_image: image(form.side_image, 'Side image', isNew),
  }
}
