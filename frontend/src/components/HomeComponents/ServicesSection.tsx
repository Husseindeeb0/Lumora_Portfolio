import { useGetHomePageQuery } from '../../clients/homeApi'
import { useGetSpaServicesQuery } from '../../clients/spaServiceApi'
import Carousel from '../Shared/Carousel'
import ServiceCard from '../Shared/ServiceCard'

/**
 * "OUR SERVICES": every service as a card in a carousel (1, 2 or 3 at once), moving every 4 seconds and
 * pausing while the mouse is over it. The title is the one the admin sets on the Services page.
 */
export default function ServicesSection() {
  const { title } = useGetHomePageQuery(undefined, { selectFromResult: ({ data }) => ({ title: data?.content?.services_section_title }) })
  // The same cached list the menu's dropdown uses: no second request.
  const { data: services = [] } = useGetSpaServicesQuery()

  if (services.length === 0) {
    return null
  }

  return (
    <section className="mb-20">
      <div className="site-container">
        <div className="text-center">
          <p className="mb-1.25 text-sm font-semibold tracking-[2px] text-gold uppercase">Our Services</p>
          <h2 className="mb-10 text-[30px] sm:text-4xl">{title ?? 'What We Offer'}</h2>
        </div>
        <Carousel
          items={services}
          getKey={(service) => service.spa_service_id}
          renderItem={(service) => <ServiceCard service={service} />}
          perView={{ 0: 1, 768: 2, 1200: 3 }}
          gap={30}
          autoplayMs={4000}
          speedMs={800}
          showArrows
          arrowsClassName="top-[40%] -right-[5%] -left-[5%] -translate-y-1/2"
          arrowClassName="flex size-11.25 items-center justify-center border-2 border-gold bg-gold/40 text-white transition-all duration-300 hover:border-gold-light hover:bg-gold"
        />
      </div>
    </section>
  )
}
