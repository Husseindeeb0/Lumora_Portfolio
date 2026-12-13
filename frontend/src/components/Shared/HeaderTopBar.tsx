import type { ReactNode } from 'react'
import { Mail, Phone } from 'lucide-react'
import { useGetBusinessInfoQuery } from '../../clients/businessInfoApi'
import { PLATFORM_NAMES } from '../../types/socialLinkTypes'
import BookingLink from './BookingLink'
import SocialIcon from './SocialIcon'

function ContactItem({ icon, href, children }: { icon: ReactNode; href: string; children: ReactNode }) {
  return (
    <li className="flex items-center gap-2.5">
      <span className="flex size-6.25 items-center justify-center rounded-full bg-gold-light text-white">{icon}</span>
      <a href={href} className="ml-2.5 text-sm leading-none font-medium text-gold-light no-underline hover:text-gold-light">
        {children}
      </a>
    </li>
  )
}

/**
 * The thin bar above the menu (desktop only, like the live site): the first email and the phones on the
 * left, the social links (a line grows under the hovered one) and a "Book now" button on the right.
 */
export default function HeaderTopBar() {
  const { data } = useGetBusinessInfoQuery()
  const email = data?.emails[0]?.value

  return (
    <div className="hidden border-b border-gold-light bg-gold min-[992px]:block">
      <div className="flex min-h-12.5 flex-wrap items-center justify-between gap-3.75 bg-cream px-15 py-2.5">
        <ul className="m-0 flex list-none flex-wrap items-center gap-6.25 p-0">
          {email && (
            <ContactItem icon={<Mail size={10} />} href={`mailto:${email}`}>
              {email}
            </ContactItem>
          )}
          {data?.phones.map((phone) => (
            <ContactItem key={phone.phone_id} icon={<Phone size={10} />} href={`tel:${phone.number}`}>
              {phone.number}
            </ContactItem>
          ))}
        </ul>

        <div className="flex flex-wrap items-center gap-5">
          <div className="flex items-center gap-6">
            {data?.social_links.map((link) => (
              <a
                key={link.social_link_id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                title={PLATFORM_NAMES[link.platform]}
                aria-label={PLATFORM_NAMES[link.platform]}
                className="relative flex items-center text-gold-light after:absolute after:inset-x-0 after:-bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-gold-light after:transition-transform after:duration-300 hover:text-gold-light hover:after:scale-x-100"
              >
                <SocialIcon platform={link.platform} />
              </a>
            ))}
          </div>
          <BookingLink
            className="rounded-full bg-white px-6.25 py-2 text-[15px] leading-tight font-semibold text-gold hover:text-white hover:shadow-[0_5px_20px_rgba(197,160,89,0.4)]"
            fillClassName="bg-gold-light"
          >
            Book now
          </BookingLink>
        </div>
      </div>
    </div>
  )
}
