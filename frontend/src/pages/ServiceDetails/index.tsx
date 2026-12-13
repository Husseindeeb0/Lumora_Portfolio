import { Link, useParams } from 'react-router-dom'
import { skipToken } from '@reduxjs/toolkit/query'
import { useGetSpaServiceQuery } from '../../clients/spaServiceApi'
import ServiceCategoryList from '../../components/ServiceDetailsComponents/ServiceCategoryList'
import ServiceDetailsContent from '../../components/ServiceDetailsComponents/ServiceDetailsContent'
import ServiceHelpLine from '../../components/ServiceDetailsComponents/ServiceHelpLine'
import PageBanner from '../../components/Shared/PageBanner'

/**
 * One service: the services banner with its name, the service list and booking box on the left, the image,
 * texts and benefits on the right. Only this page asks for GET /spa-services/{id} (the one with benefits).
 */
export default function ServiceDetails() {
  const id = Number(useParams().spaServiceId)
  const validId = Number.isInteger(id) && id > 0
  const { data: service, isLoading, isError } = useGetSpaServiceQuery(validId ? id : skipToken)

  if (!validId || isError) {
    return (
      <>
        <PageBanner bannerKey="services" title="Service not found" crumbs={[{ label: 'Services', to: '/services' }]} className="mb-7.5" />
        <div className="site-container py-20 text-center">
          <p className="mb-6">This service does not exist or was removed.</p>
          <Link to="/services" className="font-semibold text-gold hover:text-mellis-black">
            See all our services
          </Link>
        </div>
      </>
    )
  }

  return (
    <>
      <PageBanner bannerKey="services" title={service?.name ?? ''} crumbs={[{ label: 'Services', to: '/services' }]} className="mb-7.5" />

      <section className="relative z-1 py-30">
        <div className="site-container">
          {isLoading || !service ? (
            <p className="text-center">Loading...</p>
          ) : (
            <div className="grid grid-cols-1 gap-x-7.5 min-[992px]:grid-cols-[5fr_7fr] min-[1200px]:grid-cols-[1fr_2fr]">
              <div>
                <ServiceCategoryList />
                <ServiceHelpLine service={service} />
              </div>
              <ServiceDetailsContent service={service} />
            </div>
          )}
        </div>
      </section>
    </>
  )
}
