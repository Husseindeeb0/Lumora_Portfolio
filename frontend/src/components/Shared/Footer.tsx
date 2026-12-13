import { Link } from 'react-router-dom'
import { useGetBusinessInfoQuery } from '../../clients/businessInfoApi'
import { PLATFORM_NAMES } from '../../types/socialLinkTypes'
import { WEEKDAYS } from '../../types/workingHourTypes'
import Reveal from './Reveal'
import SocialIcon from './SocialIcon'

const PAGES = [
  { label: 'About', to: '/' },
  { label: 'Services', to: '/services' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Contact', to: '/contact' },
]

const dayName = (day: number) => WEEKDAYS.find((weekday) => weekday.day === day)?.name ?? ''

/** Read once when the site loads (not on every render). */
const CURRENT_YEAR = new Date().getFullYear()

function FooterTitle({ children }: { children: string }) {
  return <h4 className="mb-4.25 text-lg leading-4.5 text-white!">{children}</h4>
}

/**
 * The dark footer: contact details, page links, opening hours and social links, each column fading up
 * one after another (WOW "fadeInUp" on the live site). The data is the same cached business info the
 * header uses, so it costs no extra request.
 */
export default function Footer() {
  const { data } = useGetBusinessInfoQuery()

  return (
    <footer className="relative z-1 overflow-hidden bg-footer text-sm">
      <div className="site-container">
        <div className="grid grid-cols-1 gap-10 pt-7.5 pb-5 md:grid-cols-2 md:pt-25 md:pb-22.5 min-[1200px]:grid-cols-12">
          <Reveal delay={0.1} className="min-[1200px]:col-span-4">
            <FooterTitle>Contact</FooterTitle>
            <div className="mb-6.5 space-y-1.5">
              {data?.emails.map((email) => (
                <a key={email.contact_detail_id} href={`mailto:${email.value}`} className="block text-footer-text no-underline hover:text-gold-light">
                  {email.value}
                </a>
              ))}
              {data?.phones.map((phone) => (
                <a key={phone.phone_id} href={`tel:${phone.number}`} className="block text-footer-text no-underline hover:text-gold-light">
                  {phone.number}
                </a>
              ))}
              {data?.locations.map((location) => (
                <p key={location.contact_detail_id} className="text-footer-text">
                  {location.value}
                </p>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.2} className="min-[1200px]:col-span-2 min-[1200px]:ml-17.5">
            <FooterTitle>Pages</FooterTitle>
            <ul className="m-0 list-none space-y-1.5 p-0">
              {PAGES.map((page) => (
                <li key={page.label}>
                  <Link to={page.to} className="text-footer-text no-underline transition-colors duration-500 hover:text-gold-light">
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.3} className="min-[1200px]:col-span-3 min-[1200px]:ml-17.5">
            <FooterTitle>Timing</FooterTitle>
            <ul className="m-0 list-none space-y-1.5 p-0">
              {data?.working_hours.map((hours) => (
                <li key={hours.working_hour_id} className="text-footer-text">
                  {dayName(hours.day)}: {hours.opens_at} - {hours.closes_at}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.4} className="min-[1200px]:col-span-3 min-[1200px]:text-right">
            <FooterTitle>Links</FooterTitle>
            <div className="mb-5.75 flex items-center gap-2.5 min-[1200px]:justify-end">
              {data?.social_links.map((link) => (
                <a
                  key={link.social_link_id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={PLATFORM_NAMES[link.platform]}
                  aria-label={PLATFORM_NAMES[link.platform]}
                  className="group/social relative isolate flex size-10 items-center justify-center overflow-hidden rounded-full bg-[#1e1c20] text-white transition-colors duration-500 hover:text-mellis-pink"
                >
                  {/* White layer that drops down from the top on hover. */}
                  <span className="absolute inset-0 -z-10 origin-top scale-y-0 bg-white transition-transform delay-100 duration-400 ease-in-out group-hover/social:scale-y-100" />
                  <SocialIcon platform={link.platform} size={15} />
                </a>
              ))}
            </div>
          </Reveal>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 py-8 shadow-[0_-1px_0_0_rgba(255,255,255,0.1)] md:flex-row">
          <p className="text-footer-text">© Copyright {CURRENT_YEAR} by Lumora</p>
        </div>
      </div>
    </footer>
  )
}
