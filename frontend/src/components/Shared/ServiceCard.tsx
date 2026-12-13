import { Link } from 'react-router-dom'
import { Flower2 } from 'lucide-react'
import { FaWhatsapp } from 'react-icons/fa6'
import type { SpaServiceSummary } from '../../types/spaServiceTypes'
import BookingLink from './BookingLink'

/**
 * One service card ("services-one__single" on the live site): a round photo with a spa icon under it, the
 * name, the short description, a small gold line and a "Book now" WhatsApp button. On hover the border turns
 * pink, the photo darkens from the bottom up and the icon fills with gold.
 */
export default function ServiceCard({ service }: { service: SpaServiceSummary }) {
  return (
    <div className="group relative mb-6.25 flex min-h-117.5 flex-col items-center rounded-[5px] border border-mellis-border bg-white px-3.75 pb-5 text-center shadow-[0_4px_20px_rgba(0,0,0,0.05)] transition-all duration-400 hover:border-mellis-pink hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)]">
      <div className="relative pt-5">
        <div className="relative z-2 mx-auto flex size-41.25 items-center justify-center overflow-hidden rounded-full bg-white shadow-[0_0_0_8px_#fff]">
          <img loading="lazy" src={service.main_image_url} alt={service.name} className="block size-full object-cover" />
          <span className="absolute bottom-0 left-0 z-5 h-0 w-full rounded-full bg-black/35 transition-[height] duration-350 group-hover:h-full" />
        </div>
        <div className="absolute -bottom-4.5 left-1/2 z-6 flex size-15 -translate-x-1/2 items-center justify-center rounded-full bg-gold/15 text-gold shadow-[0_0_0_8px_#fff] transition-colors duration-300 group-hover:bg-gold group-hover:text-white">
          <Flower2 size={24} />
        </div>
      </div>

      <h3 className="mt-11.25 mb-2.5 text-[22px] leading-tight font-semibold">
        <Link to={`/services/${service.spa_service_id}`} className="text-inherit transition-colors hover:text-gold">
          {service.name}
        </Link>
      </h3>
      <p className="mx-auto mb-5 max-w-[85%] px-2.5 leading-normal wrap-break-word">{service.short_description}</p>
      <div className="mx-auto my-3.75 h-0.5 w-12.5 bg-linear-to-r from-gold to-gold-light" />

      <div className="mt-auto">
        <BookingLink
          className="gap-1.5 rounded-full border-2 border-gold px-6.25 py-2.5 font-semibold text-gold hover:text-white"
          fillClassName="bg-gold"
        >
          BOOK NOW <FaWhatsapp size={14} className="transition-transform duration-300 group-hover/btn:translate-x-0.75" />
        </BookingLink>
      </div>
    </div>
  )
}
