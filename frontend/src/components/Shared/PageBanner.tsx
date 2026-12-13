import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { Circle } from 'lucide-react'
import { useGetPageBannersQuery } from '../../clients/pageBannerApi'
import type { PageBannerKey } from '../../types/pageBannerTypes'

interface Crumb {
  label: string
  to?: string
}

interface PageBannerProps {
  bannerKey: PageBannerKey
  /** The big title (default: the banner's own title). */
  title?: string
  /** The links between "Home" and the title, e.g. Services on a service's page. */
  crumbs?: Crumb[]
  className?: string
}

/**
 * The big image at the top of the inner pages: the banner the admin uploaded, darkened, with the page title
 * and a "Home ○ Page" trail. Without an image yet it shows the site's dark color.
 */
export default function PageBanner({ bannerKey, title, crumbs = [], className = 'mb-22.5' }: PageBannerProps) {
  // One request for all four banners, cached and shared by every page.
  const { banner } = useGetPageBannersQuery(undefined, {
    selectFromResult: ({ data }) => ({ banner: data?.find((item) => item.key === bannerKey) }),
  })
  const heading = title ?? banner?.title ?? ''
  const trail: Crumb[] = [{ label: 'Home', to: '/' }, ...crumbs, { label: heading }]

  return (
    <div
      className={`flex min-h-87.5 items-center bg-mellis-black bg-cover bg-center bg-no-repeat px-0 py-16 ${className}`}
      style={
        banner?.image_url
          ? { backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.35), rgba(0, 0, 0, 0.35)), url('${banner.image_url}')` }
          : undefined
      }
    >
      <div className="site-container py-12 text-center">
        <h3 className="mb-6 text-[calc(1.525rem+3.3vw)] leading-[1.2] font-light text-white! min-[1200px]:text-[4rem]">{heading}</h3>
        <div className="inline-flex flex-wrap items-center justify-center text-white">
          {trail.map((crumb, index) => (
            <Fragment key={`${crumb.label}-${index}`}>
              {index > 0 && <Circle size={12} className="mx-4" />}
              {crumb.to ? (
                <Link to={crumb.to} className="text-white hover:text-white hover:underline">
                  {crumb.label}
                </Link>
              ) : (
                <span>{crumb.label}</span>
              )}
            </Fragment>
          ))}
        </div>
      </div>
    </div>
  )
}
