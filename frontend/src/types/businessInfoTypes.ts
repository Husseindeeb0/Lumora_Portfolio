import type { ContactDetail } from './contactDetailTypes'
import type { Phone } from './phoneTypes'
import type { SocialLink } from './socialLinkTypes'
import type { WorkingHour } from './workingHourTypes'

/** GET /business-info (BusinessInfoResource): everything the public footer and contact page show. */
export interface BusinessInfo {
  phones: Phone[]
  emails: ContactDetail[]
  locations: ContactDetail[]
  social_links: SocialLink[]
  working_hours: WorkingHour[]
}
