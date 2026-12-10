import { image } from './sharedValidator'

/** Mirrors StoreSliderRequest / UpdateSliderRequest. */
export function validateSliderImage(file: File | null): string | undefined {
  return image(file, 'Image', true)
}
