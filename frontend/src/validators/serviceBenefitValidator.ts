import { requiredText } from './sharedValidator'

/** Mirrors StoreServiceBenefitRequest / UpdateServiceBenefitRequest. */
export function validateServiceBenefit(text: string): string | undefined {
  return requiredText(text, 'Benefit', 255)
}
