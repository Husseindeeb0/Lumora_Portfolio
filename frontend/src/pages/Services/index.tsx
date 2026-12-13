import { useGetSpaServicesQuery } from '../../clients/spaServiceApi'
import Reveal from '../../components/Shared/Reveal'
import ServiceCard from '../../components/Shared/ServiceCard'

/**
 * All services as cards, three per row on large screens, fading up one after another (no banner, like the
 * live services page). The list is the same cached request the menu uses; benefits are loaded only on a
 * service's own page.
 */
export default function Services() {
  const { data: services = [], isLoading } = useGetSpaServicesQuery()

  return (
    <section className="mt-15 mb-20">
      <div className="site-container">
        <div className="text-center">
          <p className="mb-1.25 text-sm font-bold tracking-widest text-mellis-pink uppercase">Our Services</p>
          <h2 className="mb-10 text-[30px] sm:text-4xl">What We're Offering</h2>
        </div>

        {!isLoading && services.length === 0 && <p className="text-center">Our services will be listed here soon.</p>}

        <div className="grid grid-cols-1 gap-x-7.5 md:grid-cols-2 min-[992px]:grid-cols-3">
          {services.map((service, index) => (
            <Reveal key={service.spa_service_id} delay={(index % 3) * 0.1 + 0.1}>
              <ServiceCard service={service} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
