import { useRef } from 'react'
import { motion, useInView, useScroll, useTransform } from 'motion/react'
import { useGetHomePageQuery } from '../../clients/homeApi'
import type { ExtraService } from '../../types/extraServiceTypes'
import Reveal from '../Shared/Reveal'

/** The band itself. Mounted only when there is something to show, because useScroll needs its element on the page. */
function ExtraServicesBand({ services, background }: { services: ExtraService[]; background: string | null | undefined }) {
  const sectionRef = useRef<HTMLElement>(null)
  // CSS backgrounds have no loading="lazy", so the photo is added only when the section is about to show.
  const near = useInView(sectionRef, { once: true, margin: '600px 0px' })
  // 0 when the section enters the screen from below, 1 when it leaves at the top.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] })
  const backgroundPosition = useTransform(scrollYProgress, [0, 1], ['center 35%', 'center 65%'])

  return (
    <motion.section
      ref={sectionRef}
      className="relative bg-mellis-black bg-cover bg-no-repeat py-20 text-white"
      style={{ backgroundImage: near && background ? `url('${background}')` : undefined, backgroundPosition }}
    >
      <div className="absolute inset-0 z-1 bg-black/65" />
      <div className="site-container relative z-2">
        <div className="grid grid-cols-1 items-center gap-7.5 min-[992px]:grid-cols-2">
          <Reveal>
            <p className="mb-3 text-sm font-semibold tracking-[2px] text-gold-light uppercase">What else we do</p>
            <h2 className="text-[30px] leading-tight text-white! sm:text-[40px]">Because Self care is in the details</h2>
          </Reveal>
          <Reveal delay={0.2}>
            <ul className="m-0 grid list-none grid-cols-1 gap-x-7 gap-y-3 p-0 sm:grid-cols-2">
              {services.map((service) => (
                <li
                  key={service.extra_service_id}
                  className="flex items-center border-b border-white/10 py-2 text-base text-white transition-colors duration-300 hover:text-gold-light"
                >
                  <span className="mr-2.5 text-gold-light">✦</span>
                  {service.name}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </motion.section>
  )
}

/**
 * "WHAT ELSE WE DO": the extra services on the background photo the admin uploads, darkened. The photo
 * moves a little slower than the page while scrolling (the live site's parallax effect).
 */
export default function ExtraServicesSection() {
  const { services, background } = useGetHomePageQuery(undefined, {
    selectFromResult: ({ data }) => ({ services: data?.extra_services, background: data?.content?.extra_services_background_url }),
  })

  if (!services || services.length === 0) {
    return null
  }

  return <ExtraServicesBand services={services} background={background} />
}
