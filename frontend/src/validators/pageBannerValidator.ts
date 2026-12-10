import { image } from './sharedValidator'

/** Mirrors UpdatePageBannerRequest. */
export function validatePageBanner(file: File | null): string | undefined {
  return image(file, 'Banner image', true)
}
