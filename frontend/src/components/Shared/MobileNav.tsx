import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, ChevronRight, Mail, Phone, X } from 'lucide-react'
import { useGetBusinessInfoQuery } from '../../clients/businessInfoApi'
import { useGetSpaServicesQuery } from '../../clients/spaServiceApi'
import { PLATFORM_NAMES } from '../../types/socialLinkTypes'
import BookingLink from './BookingLink'
import SocialIcon from './SocialIcon'

interface MobileNavProps {
  open: boolean
  onClose: () => void
}

function MenuLink({ to, onClose, children }: { to: string; onClose: () => void; children: ReactNode }) {
  return (
    <li className="border-b border-white/10">
      <Link to={to} onClick={onClose} className="flex items-center justify-between py-3 font-medium text-gold no-underline transition-colors hover:text-gold-light">
        {children}
        <ChevronRight size={16} className="text-gold-light" />
      </Link>
    </li>
  )
}

/** The panel's content. It mounts only while the menu is open, so its queries run only then (and are cached). */
function MobileNavContent({ onClose }: { onClose: () => void }) {
  const [servicesOpen, setServicesOpen] = useState(false)
  const { data: services = [] } = useGetSpaServicesQuery()
  const { data: info } = useGetBusinessInfoQuery()

  return (
    <>
      <button type="button" onClick={onClose} className="absolute top-5 right-5 cursor-pointer text-gold transition-colors hover:text-gold-light" aria-label="Close menu">
        <X size={24} />
      </button>

      <div className="mt-3 text-center">
        <Link to="/" onClick={onClose}>
          <img src="/images/lumora-logo-white.webp" alt="Lumora" className="mx-auto max-w-40 rounded-xl" />
        </Link>
      </div>

      <ul className="m-0 mt-6 list-none p-0">
        <MenuLink to="/" onClose={onClose}>
          Home
        </MenuLink>
        <MenuLink to="/collection" onClose={onClose}>
          Lumora Collection
        </MenuLink>
        <li className="border-b border-white/10">
          <button
            type="button"
            onClick={() => setServicesOpen(!servicesOpen)}
            className="flex w-full cursor-pointer items-center justify-between py-3 font-medium text-gold transition-colors hover:text-gold-light"
            aria-expanded={servicesOpen}
          >
            Services
            <ChevronDown size={16} className={`text-gold-light transition-transform duration-300 ${servicesOpen ? 'rotate-180' : ''}`} />
          </button>
          <AnimatePresence initial={false}>
            {servicesOpen && (
              <motion.ul
                className="m-0 list-none overflow-hidden border-l-[3px] border-gold bg-ink pl-3.75"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <li>
                  <Link to="/services" onClick={onClose} className="block py-2.5 text-[0.9rem] text-gold no-underline hover:text-gold-light">
                    All Services
                  </Link>
                </li>
                {services.map((service) => (
                  <li key={service.spa_service_id}>
                    <Link
                      to={`/services/${service.spa_service_id}`}
                      onClick={onClose}
                      className="block py-2.5 text-[0.9rem] text-gold no-underline hover:text-gold-light"
                    >
                      {service.name}
                    </Link>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </li>
        <MenuLink to="/gallery" onClose={onClose}>
          Gallery
        </MenuLink>
        <MenuLink to="/contact" onClose={onClose}>
          Contact
        </MenuLink>
      </ul>

      <div className="my-5 mt-6 space-y-2 text-[0.9rem]">
        {info?.emails.map((email) => (
          <p key={email.contact_detail_id} className="flex items-center gap-2 text-gold">
            <Mail size={14} className="text-gold-light" />
            <a href={`mailto:${email.value}`} className="text-gold no-underline hover:text-gold-light">
              {email.value}
            </a>
          </p>
        ))}
        {info?.phones.map((phone) => (
          <p key={phone.phone_id} className="flex items-center gap-2 text-gold">
            <Phone size={14} className="text-gold-light" />
            <a href={`tel:${phone.number}`} className="text-gold no-underline hover:text-gold-light">
              {phone.number}
            </a>
          </p>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-7">
        {info?.social_links.map((link) => (
          <a
            key={link.social_link_id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={PLATFORM_NAMES[link.platform]}
            className="text-gold transition-colors hover:text-gold-light"
          >
            <SocialIcon platform={link.platform} size={18} />
          </a>
        ))}
      </div>

      <div className="mt-6">
        <BookingLink className="rounded-full bg-gold px-10 py-3 font-semibold text-white hover:shadow-[0_10px_30px_rgba(197,160,89,0.4)]" fillClassName="bg-gold-light">
          Book now
        </BookingLink>
      </div>
    </>
  )
}

/**
 * The menu for phones and tablets: a dark panel that slides in from the left over a darkened page.
 * Closes with the X, a click on the dark area, the Escape key or any link.
 */
export default function MobileNav({ open, onClose }: MobileNavProps) {
  useEffect(() => {
    if (!open) {
      return
    }
    const closeOnEscape = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    document.addEventListener('keydown', closeOnEscape)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-1000 cursor-pointer bg-black/60"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          />
          <motion.aside
            className="fixed top-0 left-0 z-1001 h-full w-4/5 max-w-87.5 overflow-y-auto bg-footer p-5 text-white"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <MobileNavContent onClose={onClose} />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
