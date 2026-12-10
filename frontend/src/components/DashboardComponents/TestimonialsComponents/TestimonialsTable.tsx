import { Trash } from 'lucide-react'
import Pagination from '../../Shared/Pagination'
import type { PaginatedResponse } from '../../../types/sharedTypes'
import { TESTIMONIAL_STATUSES, type Testimonial, type TestimonialStatus } from '../../../types/testimonialTypes'
import StatusBadge from './StatusBadge'

interface TestimonialsTableProps {
  testimonials: PaginatedResponse<Testimonial> | undefined
  isFetching: boolean
  statusFilter: TestimonialStatus | ''
  onStatusFilterChange: (status: TestimonialStatus | '') => void
  onPageChange: (page: number) => void
  onChangeStatus: (testimonial: Testimonial, status: TestimonialStatus) => void
  onShowDetails: (testimonial: Testimonial) => void
  onDelete: (testimonial: Testimonial) => void
}

const pinkButton =
  'inline-flex cursor-pointer items-center gap-1 rounded-[10px] bg-linear-to-br from-[#de96c0] to-[#f5cce2] px-3 py-1.5 text-sm font-semibold text-[#4a0f38] transition hover:-translate-y-0.5 hover:shadow-[0_4px_10px_rgba(222,150,192,0.35)]'

export default function TestimonialsTable({
  testimonials,
  isFetching,
  statusFilter,
  onStatusFilterChange,
  onPageChange,
  onChangeStatus,
  onShowDetails,
  onDelete,
}: TestimonialsTableProps) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-[0_4px_12px_rgba(222,150,192,0.15)]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h4 className="text-2xl font-medium text-lumora-pink">Testimonials (Manage)</h4>
        <select
          className="form-select w-45!"
          value={statusFilter}
          onChange={(event) => onStatusFilterChange(event.target.value as TestimonialStatus | '')}
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <small className="text-[#888]">{testimonials?.meta.total ?? 0} total</small>
      </div>

      <div className={`table-responsive transition-opacity ${isFetching ? 'opacity-60' : ''}`}>
        <table className="data-table striped hover min-w-140!">
          <thead>
            <tr>
              <th>Name / Role</th>
              <th className="w-57.5">Status</th>
              <th className="w-37.5">Actions</th>
            </tr>
          </thead>
          <tbody>
            {testimonials?.data.length === 0 && (
              <tr>
                <td colSpan={3} className="text-center! text-[#888]">
                  No testimonials found.
                </td>
              </tr>
            )}
            {testimonials?.data.map((testimonial) => (
              <tr key={testimonial.testimonial_id}>
                <td>
                  <div className="font-bold text-[#222]">{testimonial.name}</div>
                  <div className="text-[0.9rem] text-[#9b6d82]">{testimonial.role}</div>
                </td>
                <td>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={testimonial.status} />
                    <select
                      className="form-select form-select-sm w-30! rounded-[10px]!"
                      value={testimonial.status}
                      onChange={(event) => onChangeStatus(testimonial, event.target.value as TestimonialStatus)}
                    >
                      {TESTIMONIAL_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>
                </td>
                <td>
                  <div className="flex gap-2">
                    <button type="button" className={pinkButton} onClick={() => onShowDetails(testimonial)}>
                      Details
                    </button>
                    <button type="button" className={pinkButton} onClick={() => onDelete(testimonial)} aria-label="Delete">
                      <Trash size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {testimonials && <Pagination meta={testimonials.meta} onPageChange={onPageChange} />}
    </div>
  )
}
