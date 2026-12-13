import { MapPin } from 'lucide-react'
import { useGetBusinessInfoQuery } from '../../clients/businessInfoApi'

/**
 * A Google map of the first address the admin entered (the live site hard-codes its map). The plain
 * "maps?q=...&output=embed" link needs no API key. Without an address yet it shows a placeholder.
 */
export default function ContactMap() {
  const { location } = useGetBusinessInfoQuery(undefined, {
    selectFromResult: ({ data }) => ({ location: data?.locations[0]?.value }),
  })

  return (
    <div className="h-full min-h-112.5 overflow-hidden rounded-md shadow-[0_0.125rem_0.25rem_rgba(0,0,0,0.075)]">
      {location ? (
        <iframe
          title={`Map: ${location}`}
          src={`https://maps.google.com/maps?q=${encodeURIComponent(location)}&output=embed`}
          className="size-full min-h-112.5 border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <div className="flex size-full min-h-112.5 flex-col items-center justify-center gap-3 bg-cream text-gold">
          <MapPin size={40} />
          <p className="text-mellis-gray">Our location will be shown here soon.</p>
        </div>
      )}
    </div>
  )
}
