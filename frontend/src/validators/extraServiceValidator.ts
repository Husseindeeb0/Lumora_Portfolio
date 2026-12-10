import { requiredText } from './sharedValidator'

/** Mirrors StoreExtraServiceRequest / UpdateExtraServiceRequest. */
export function validateExtraService(name: string): string | undefined {
  return requiredText(name, 'Service name', 255)
}
