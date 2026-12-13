import Modal from '../../Shared/Modal'
import type { Testimonial, TestimonialStatus } from '../../../types/testimonialTypes'

interface TestimonialDetailsModalProps {
  testimonial: Testimonial | null
  onClose: () => void
  onChangeStatus: (testimonial: Testimonial, status: TestimonialStatus) => void
}

/** The visitor's full message, rating and photo, with Approve / Reject. */
export default function TestimonialDetailsModal({ testimonial, onClose, onChangeStatus }: TestimonialDetailsModalProps) {
  return (
    <Modal
      open={testimonial !== null}
      onClose={onClose}
      title="Testimonial Details"
      centered
      contentClassName="rounded-[14px]!"
      headerStyle={{ borderBottom: 'none' }}
      titleStyle={{ color: '#de96c0' }}
      footer={
        testimonial && (
          <>
            <button type="button" className="btn btn-outline-secondary" onClick={onClose}>
              Close
            </button>
            <button type="button" className="btn btn-success" onClick={() => onChangeStatus(testimonial, 'approved')}>
              Approve
            </button>
            <button type="button" className="btn btn-danger" onClick={() => onChangeStatus(testimonial, 'rejected')}>
              Reject
            </button>
          </>
        )
      }
    >
      {testimonial && (
        <div className="flex items-start gap-3.5">
          <img
            loading="lazy"
            src={testimonial.image_url ?? '/images/default-avatar.jpg'}
            alt=""
            className="size-20 shrink-0 rounded-full border-2 border-[#f8bbd0] object-cover"
          />
          <div className="min-w-0 flex-1">
            <h5 className="text-lg font-semibold text-[#222]">{testimonial.name}</h5>
            <div className="mb-2 text-[#9b6d82]">{testimonial.role}</div>
            <div className="mb-2.5 text-xl tracking-wider text-[#f39cbd]" aria-label={`${testimonial.rating} of 5 stars`}>
              {'★'.repeat(testimonial.rating)}
              {'☆'.repeat(5 - testimonial.rating)}
            </div>
            <p className="wrap-break-word whitespace-pre-line text-[#333]">{testimonial.message}</p>
          </div>
        </div>
      )}
    </Modal>
  )
}
