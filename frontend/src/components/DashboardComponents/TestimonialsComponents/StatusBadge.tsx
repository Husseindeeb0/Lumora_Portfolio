import type { TestimonialStatus } from '../../../types/testimonialTypes'

const STYLES: Record<TestimonialStatus, { background: string; color: string }> = {
  pending: { background: 'linear-gradient(135deg,#f8bbd0,#f4a3c0)', color: '#5b1630' },
  approved: { background: 'linear-gradient(135deg,#c8e6c9,#a5d6a7)', color: '#1b5e20' },
  rejected: { background: 'linear-gradient(135deg,#ffcdd2,#ff9ea3)', color: '#6a0b0b' },
}

export default function StatusBadge({ status }: { status: TestimonialStatus }) {
  return (
    <span
      className="inline-block min-w-21.5 rounded-[20px] px-3 py-1 text-center text-[0.85rem] font-bold capitalize"
      style={STYLES[status]}
    >
      {status}
    </span>
  )
}
