/** The SocialPlatform enum of the backend. */
export const SOCIAL_PLATFORMS = ['facebook', 'instagram', 'tiktok', 'whatsapp', 'youtube', 'x', 'linkedin', 'snapchat'] as const

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number]

/** The display name of each platform. */
export const PLATFORM_NAMES: Record<SocialPlatform, string> = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  whatsapp: 'WhatsApp',
  youtube: 'YouTube',
  x: 'X',
  linkedin: 'LinkedIn',
  snapchat: 'Snapchat',
}

/** SocialLinkResource. */
export interface SocialLink {
  social_link_id: number
  platform: SocialPlatform
  url: string
  sort_order: number
}

/** POST /social-links (SocialLinkData). */
export interface CreateSocialLinkRequest {
  platform: SocialPlatform
  url: string
}

/** PUT /social-links/{id} (SocialLinkData). */
export interface UpdateSocialLinkRequest {
  social_link_id: number
  platform: SocialPlatform
  url: string
}
