import type { IconType } from 'react-icons'
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaSnapchat,
  FaTiktok,
  FaWhatsapp,
  FaXTwitter,
  FaYoutube,
} from 'react-icons/fa6'
import type { SocialPlatform } from '../../types/socialLinkTypes'

/** The brand logo of each platform (lucide has no brand logos, so these come from react-icons' Font Awesome set). */
const ICONS: Record<SocialPlatform, IconType> = {
  facebook: FaFacebookF,
  instagram: FaInstagram,
  tiktok: FaTiktok,
  whatsapp: FaWhatsapp,
  youtube: FaYoutube,
  x: FaXTwitter,
  linkedin: FaLinkedinIn,
  snapchat: FaSnapchat,
}

interface SocialIconProps {
  platform: SocialPlatform
  size?: number
  className?: string
}

export default function SocialIcon({ platform, size = 16, className }: SocialIconProps) {
  const Icon = ICONS[platform]

  return <Icon size={size} className={className} aria-hidden="true" />
}
