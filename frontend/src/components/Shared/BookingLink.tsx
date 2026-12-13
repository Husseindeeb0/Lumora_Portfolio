import type { ReactNode } from 'react'
import { useGetBusinessInfoQuery } from '../../clients/businessInfoApi'
import AnimatedButton from './AnimatedButton'

const BOOKING_MESSAGE = 'Hello, I would like to book an appointment.'

interface BookingLinkProps {
  children: ReactNode
  className?: string
  fillClassName?: string
}

/**
 * Every "Book now" button of the live site opens WhatsApp with the primary phone and a ready message.
 * Without a phone yet, it goes to the contact page instead.
 */
export default function BookingLink({ children, className, fillClassName }: BookingLinkProps) {
  // selectFromResult: this button re-renders only when the primary number changes, not for other business info.
  const { primaryNumber } = useGetBusinessInfoQuery(undefined, {
    selectFromResult: ({ data }) => ({ primaryNumber: data?.phones.find((phone) => phone.is_primary)?.number }),
  })

  if (!primaryNumber) {
    return (
      <AnimatedButton to="/contact" className={className} fillClassName={fillClassName}>
        {children}
      </AnimatedButton>
    )
  }

  const url = `https://wa.me/${primaryNumber.replace(/\D/g, '')}?text=${encodeURIComponent(BOOKING_MESSAGE)}`

  return (
    <AnimatedButton href={url} className={className} fillClassName={fillClassName}>
      {children}
    </AnimatedButton>
  )
}
