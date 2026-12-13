import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, Menu } from 'lucide-react'
import { useGetSpaServicesQuery } from '../../clients/spaServiceApi'

const linkClasses = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-1 text-[15px] font-semibold tracking-[0.1em] uppercase no-underline transition-colors duration-300 hover:text-gold ${
    isActive ? 'text-gold' : 'text-ink'
  }`

/**
 * The services list that opens under "Services" on hover: it unfolds from the top (like the live site's
 * scaleY menu) and its items slide in one after another.
 */
function ServicesDropdown() {
  const [open, setOpen] = useState(false)
  const { data: services = [] } = useGetSpaServicesQuery()

  return (
    <li className="relative py-8.75" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <NavLink to="/services" className={linkClasses} onClick={() => setOpen(false)}>
        Services <ChevronDown size={14} className={`transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </NavLink>

      <AnimatePresence>
        {open && services.length > 0 && (
          <motion.ul
            className="absolute top-full left-0 z-99 m-0 flex min-w-62.5 origin-top list-none flex-col gap-2.5 border-t-[3px] border-gold bg-white p-0 py-2 shadow-[0_10px_60px_rgba(0,0,0,0.07)]"
            variants={{
              hidden: { opacity: 0, scaleY: 0, transition: { duration: 0.3, ease: 'easeIn' } },
              visible: { opacity: 1, scaleY: 1, transition: { duration: 0.5, ease: 'easeOut', staggerChildren: 0.05, delayChildren: 0.1 } },
            }}
            initial="hidden"
            animate="visible"
            exit="hidden"
          >
            {services.map((service) => (
              <motion.li key={service.spa_service_id} variants={{ hidden: { opacity: 0, x: -12 }, visible: { opacity: 1, x: 0 } }}>
                <Link
                  to={`/services/${service.spa_service_id}`}
                  onClick={() => setOpen(false)}
                  className="block px-5 py-2.5 text-lg leading-7.5 font-medium text-mellis-black no-underline transition-all duration-300 hover:bg-gold/5 hover:pl-6.5 hover:text-gold"
                >
                  {service.name}
                </Link>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </li>
  )
}

/**
 * The white menu bar with the logo. It sticks to the top of the window once the top bar has scrolled away
 * (the live site does the same with a "fixed-header" class). The links show from 1200 px; below that the
 * hamburger opens the mobile menu.
 */
export default function MainMenu({ onOpenMobileMenu }: { onOpenMobileMenu: () => void }) {
  return (
    <nav className="sticky top-0 z-990 w-full bg-white shadow-[0_2px_10px_rgba(0,0,0,0.05)]">
      <div className="flex flex-wrap items-center justify-between px-3.75 py-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.07)] min-[992px]:px-15 min-[1200px]:py-0">
        <Link to="/" className="block">
          <img src="/images/lumora-logo-black.png" alt="Lumora" className="h-12.5 w-auto object-contain min-[992px]:h-15" />
        </Link>

        <button type="button" onClick={onOpenMobileMenu} className="cursor-pointer p-2 text-gold transition-colors hover:text-gold-light min-[1200px]:hidden" aria-label="Open menu">
          <Menu size={28} />
        </button>

        <ul className="m-0 hidden list-none items-center gap-13.75 p-0 min-[1200px]:flex">
          <li className="py-8.75">
            <NavLink to="/" end className={linkClasses}>
              Home
            </NavLink>
          </li>
          <li className="py-8.75">
            <NavLink to="/collection" className={linkClasses}>
              Lumora Collection
            </NavLink>
          </li>
          <ServicesDropdown />
          <li className="py-8.75">
            <NavLink to="/gallery" className={linkClasses}>
              Gallery
            </NavLink>
          </li>
          <li className="py-8.75">
            <NavLink to="/contact" className={linkClasses}>
              Contact
            </NavLink>
          </li>
        </ul>
      </div>
    </nav>
  )
}
