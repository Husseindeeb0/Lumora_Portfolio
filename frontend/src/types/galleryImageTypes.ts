/** GalleryImageResource. */
export interface GalleryImage {
  gallery_image_id: number
  spa_service: { spa_service_id: number; name: string }
  image_url: string
}

/** POST /gallery-images (CreateGalleryImageData): one image per request. */
export interface CreateGalleryImageRequest {
  spa_service_id: number
  image: File
}
