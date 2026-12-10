import { image, optionalText, requiredText } from './sharedValidator'

/** Mirrors UpdateHomeContentRequest, one check per form that sends part of it. */
export const homeContentValidator = {
  aboutText: (value: string) => optionalText(value, 'About text', 10000),
  aboutImage: (file: File | null) => image(file, 'Image', false),
  mission: (value: string) => optionalText(value, 'Mission', 2000),
  vision: (value: string) => optionalText(value, 'Vision', 2000),
  servicesSectionTitle: (value: string) => requiredText(value, 'Section title', 255),
  extraServicesBackground: (file: File | null) => image(file, 'Background image', true),
}
