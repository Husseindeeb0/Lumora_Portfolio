import { image, type FormErrors } from './sharedValidator'

export interface GalleryImagesForm {
  spa_service_id: number | null
  images: File[]
}

/** Mirrors StoreGalleryImageRequest, for every selected image (each is sent as its own request). */
export function validateGalleryImages(form: GalleryImagesForm): FormErrors<GalleryImagesForm> {
  const imageError =
    form.images.length === 0
      ? 'Select at least one image.'
      : form.images.map((file) => image(file, file.name, true)).find(Boolean)

  return {
    spa_service_id: form.spa_service_id === null ? 'Choose a service.' : undefined,
    images: imageError,
  }
}
