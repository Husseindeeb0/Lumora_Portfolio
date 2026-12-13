import { PhoneCall } from 'lucide-react'
import { useGetBusinessInfoQuery } from '../../clients/businessInfoApi'
import type { SpaService } from '../../types/spaServiceTypes'

/**
 * The booking box under the service list: the service's side image, then a gold box with a phone icon,
 * "Book for You" and every phone number as a WhatsApp link.
 */
export default function ServiceHelpLine({ service }: { service: SpaService }) {
  // Only the phones: this box does not re-render for other business info.
  const { phones = [] } = useGetBusinessInfoQuery(undefined, {
    selectFromResult: ({ data }) => ({ phones: data?.phones }),
  })

  return (
    <div>
      <img loading="lazy" src={service.side_image_url} alt={service.name} className="block w-full" />
      <div className="bg-gold pb-8.25 text-center">
        <div className="group/icon relative mx-auto -mt-12.25 flex size-25.25 items-center justify-center rounded-full bg-white transition-all duration-500 hover:bg-mellis-black">
          <PhoneCall size={42} className="text-gold transition-all duration-500 group-hover/icon:text-white" />
        </div>
        <p className="mt-5.25 font-baskerville text-white">Book for You</p>
        {phones.map((phone) => (
          <h3 key={phone.phone_id} className="text-[26px] leading-8">
            <a
              href={`https://wa.me/${phone.number.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white transition-all duration-500 hover:text-mellis-black"
            >
              {phone.number}
            </a>
          </h3>
        ))}
      </div>
    </div>
  )
}
