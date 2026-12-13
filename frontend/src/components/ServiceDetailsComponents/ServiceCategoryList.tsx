import { NavLink } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { useGetSpaServicesQuery } from '../../clients/spaServiceApi'

/**
 * Every service as a link on a cream block; the open one (and the hovered one) turns white with a gold circle.
 * It reuses the services list the menu already loaded, so it sends no new request.
 */
export default function ServiceCategoryList() {
  const { data: services = [] } = useGetSpaServicesQuery()

  return (
    <div className="mb-7.5 bg-cream px-5 py-8.5">
      <ul>
        {services.map((service) => (
          <li key={service.spa_service_id}>
            <NavLink
              to={`/services/${service.spa_service_id}`}
              className={({ isActive }) =>
                `group/item relative z-1 flex items-center py-3.75 pr-5 pl-20 text-base font-semibold text-mellis-gray transition-all duration-500 hover:bg-white hover:text-mellis-gray hover:shadow-[0_10px_60px_rgba(0,0,0,0.07)] ${
                  isActive ? 'active bg-white shadow-[0_10px_60px_rgba(0,0,0,0.07)]' : ''
                }`
              }
            >
              {service.name}
              <span className="absolute top-1/2 left-7.5 flex size-7 -translate-y-1/2 items-center justify-center rounded-full bg-white text-mellis-gray transition-all duration-500 group-hover/item:bg-gold group-hover/item:text-white group-[.active]/item:bg-gold group-[.active]/item:text-white">
                <ChevronRight size={14} />
              </span>
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  )
}
