import { Check } from 'lucide-react'
import type { SpaService } from '../../types/spaServiceTypes'

/**
 * The right column: the main image (tinted pink, zooms in on hover), the name, the short and the long
 * description (its line breaks kept), then the benefits with gold check marks.
 */
export default function ServiceDetailsContent({ service }: { service: SpaService }) {
  const benefits = service.benefits ?? []

  return (
    <div className="relative mt-15 min-[992px]:mt-0">
      <div className="group relative mb-4 aspect-video max-h-75 overflow-hidden rounded-xl after:pointer-events-none after:absolute after:inset-0 after:z-2 after:rounded-xl after:bg-mellis-pink/35 after:mix-blend-multiply md:max-h-125">
        <img
          loading="lazy"
          src={service.main_image_url}
          alt={service.name}
          className="block size-full rounded-xl object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      <h3 className="mt-5.5 mb-5.25 text-[34px] leading-11">{service.name}</h3>
      <p>{service.short_description}</p>
      {service.long_description && <p className="mt-7.5 mb-12.5 whitespace-pre-line">{service.long_description}</p>}

      {benefits.length > 0 && (
        <>
          <h3 className="mt-6 text-3xl leading-10">Benefits</h3>
          <ul>
            {benefits.map((benefit) => (
              <li key={benefit.service_benefit_id} className="flex items-center">
                <Check size={15} strokeWidth={3} className="shrink-0 text-gold" />
                <p className="ml-2.5 font-semibold text-mellis-black">{benefit.text}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
