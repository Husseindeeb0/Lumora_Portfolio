/** HomeContentResource. */
export interface HomeContent {
  about_text: string | null
  about_image_url: string | null
  mission: string | null
  vision: string | null
  services_section_title: string
  extra_services_background_url: string | null
}

/** PATCH /home-content (UpdateHomeContentData): only the fields sent change; null clears a text. */
export interface UpdateHomeContentRequest {
  about_text?: string | null
  about_image?: File
  mission?: string | null
  vision?: string | null
  services_section_title?: string
  extra_services_background?: File
}
