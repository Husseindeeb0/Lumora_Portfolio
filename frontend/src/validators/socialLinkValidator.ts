import { requiredText } from './sharedValidator'

/** Mirrors StoreSocialLinkRequest / UpdateSocialLinkRequest: an http(s) link. */
export function validateSocialLinkUrl(url: string): string | undefined {
  return requiredText(url, 'Link', 2048) ?? (/^https?:\/\/\S+$/i.test(url.trim()) ? undefined : 'The link must start with http:// or https://.')
}
