import { Flower2, Mail, Star, Users, type LucideIcon } from 'lucide-react'
import { useGetInquiriesQuery } from '../../../clients/inquiryApi'
import { useGetSpaServicesQuery } from '../../../clients/spaServiceApi'
import { useGetTestimonialsQuery } from '../../../clients/testimonialApi'

interface StatCard {
  label: string
  value: number | undefined
  icon: LucideIcon
  background: string
  color: string
}

/**
 * The four counters of the dashboard home. There is no counting endpoint: each number is the total of a
 * feature's own list (the paginated lists give it in meta.total).
 */
export default function StatCards() {
  const { data: services } = useGetSpaServicesQuery()
  const { data: inquiries } = useGetInquiriesQuery({})
  const { data: unreadInquiries } = useGetInquiriesQuery({ is_read: false })
  const { data: testimonials } = useGetTestimonialsQuery({})

  const cards: StatCard[] = [
    { label: 'Services', value: services?.length, icon: Flower2, background: 'linear-gradient(135deg,#fce4ec,#f8bbd0)', color: '#b83b6a' },
    { label: 'Messages', value: inquiries?.meta.total, icon: Mail, background: 'linear-gradient(135deg,#ffe0b2,#ffcc80)', color: '#b85c00' },
    { label: 'Testimonials', value: testimonials?.meta.total, icon: Star, background: 'linear-gradient(135deg,#f8bbd0,#f48fb1)', color: '#ad1457' },
    { label: 'Pending messages', value: unreadInquiries?.meta.total, icon: Users, background: 'linear-gradient(135deg,#e1bee7,#ce93d8)', color: '#6a1b9a' },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
      {cards.map(({ label, value, icon: Icon, background, color }) => (
        <div
          key={label}
          className="relative flex min-h-24 min-w-0 flex-col items-center justify-center overflow-hidden rounded-xl px-2 py-3 text-center shadow-[0_4px_12px_rgba(0,0,0,0.08)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_10px_24px_rgba(0,0,0,0.12)]"
          style={{ background, color }}
        >
          {/* The two soft bubbles in the corners of the live cards. */}
          <span className="pointer-events-none absolute -top-4 -right-4 size-14 rounded-full bg-white/25" />
          <span className="pointer-events-none absolute -bottom-5 -left-5 size-12 rounded-full bg-white/20" />
          <Icon size={22} className="relative mb-1" />
          <h5 className="relative truncate text-sm font-semibold max-w-full">{label}</h5>
          <h2 className="relative text-2xl leading-tight font-medium">{value ?? '…'}</h2>
        </div>
      ))}
    </div>
  )
}
