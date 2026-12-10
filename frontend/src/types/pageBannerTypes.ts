export type PageBannerKey = 'gallery' | 'contact' | 'services' | 'collection'

/** PageBannerResource. image_url is null until a banner is uploaded. */
export interface PageBanner {
  key: PageBannerKey
  title: string
  image_url: string | null
}

/** PATCH /page-banners/{key}: only the image changes. */
export interface UpdatePageBannerRequest {
  key: PageBannerKey
  image: File
}
