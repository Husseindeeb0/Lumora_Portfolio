import { Eye, MessageCircle, Table, Trash } from 'lucide-react'
import Pagination from '../../Shared/Pagination'
import type { Inquiry } from '../../../types/inquiryTypes'
import type { PaginatedResponse } from '../../../types/sharedTypes'

interface InquiriesTableProps {
  inquiries: PaginatedResponse<Inquiry> | undefined
  isFetching: boolean
  /** "View now" in the new-messages alert colors the unread rows. */
  highlightUnread: boolean
  onPageChange: (page: number) => void
  onChangeRead: (inquiry: Inquiry, isRead: boolean) => void
  onShowDetails: (inquiry: Inquiry) => void
  onDelete: (inquiry: Inquiry) => void
}

/** "2026-12-05 18:17:04", in the admin's own time zone. */
export function formatDateTime(isoDate: string): string {
  const date = new Date(isoDate)
  const pad = (value: number) => String(value).padStart(2, '0')

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

/** Testimonial form link sent to customers whose request is done. */
const TESTIMONIAL_LINK = `${window.location.origin}/?testimonial=add`

/**
 * Opens WhatsApp with a ready message, like the live dashboard: "in progress" for an unread inquiry,
 * "completed" (with the testimonial link) for a read one.
 */
function openWhatsApp(inquiry: Inquiry): void {
  const service = inquiry.spa_service?.name ?? 'your request'
  const date = formatDateTime(inquiry.created_at).slice(0, 10)
  const message = inquiry.is_read
    ? `Hello ${inquiry.name} 🌸\n\nWe are happy to let you know that your service *${service}* has been successfully completed.\n\nIf you had a good experience, please leave us a testimonial here:\n\n${TESTIMONIAL_LINK}\n\nHope to always see you among Lumora's family 💖`
    : `Hello ${inquiry.name} 🌸\n\nThank you for reaching out regarding the service: *${service}*.\nWe received your request on ${date}, and it is currently *in progress*.\n\nWe will review your inquiry and get back to you as soon as possible.\n\nThank you for choosing Lumora 💖`
  const phone = `${inquiry.country_code}${inquiry.phone}`.replace(/\D/g, '')

  window.open(`https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`, '_blank', 'noopener')
}

export default function InquiriesTable({
  inquiries,
  isFetching,
  highlightUnread,
  onPageChange,
  onChangeRead,
  onShowDetails,
  onDelete,
}: InquiriesTableProps) {
  return (
    <div className="dashboard-card mb-6 shadow-[0_1rem_3rem_rgba(0,0,0,0.1)]! hover:transform-none!">
      <div className="dashboard-card-header flex items-center gap-2 pt-4">
        <Table size={16} /> Contact Table
      </div>
      <div className="dashboard-card-body">
        <div className={`table-responsive transition-opacity ${isFetching ? 'opacity-60' : ''}`}>
          <table className="data-table striped hover [&_thead_th]:border-b-2 [&_thead_th]:border-b-[#ffd6e5] [&_thead_th]:bg-[#ffe6ed] [&_thead_th]:text-[#333]">
            <thead>
              <tr>
                <th>name</th>
                <th>email</th>
                <th>Date</th>
                <th>status</th>
                <th className="text-center!">Details</th>
                <th>phone</th>
                <th className="text-center!">Delete</th>
              </tr>
            </thead>
            <tbody>
              {inquiries?.data.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center! text-[#888]">
                    No messages found.
                  </td>
                </tr>
              )}
              {inquiries?.data.map((inquiry) => {
                const highlighted = highlightUnread && !inquiry.is_read
                const cellStyle = highlighted ? { backgroundColor: '#edf1cb' } : undefined

                return (
                  <tr key={inquiry.inquiry_id}>
                    <td style={cellStyle} className={inquiry.is_read ? '' : 'font-bold'}>
                      {inquiry.name}
                    </td>
                    <td style={cellStyle}>{inquiry.email}</td>
                    <td style={cellStyle} className="whitespace-nowrap">
                      {formatDateTime(inquiry.created_at)}
                    </td>
                    <td style={cellStyle}>
                      <select
                        className="form-select form-select-sm min-w-22.5"
                        value={inquiry.is_read ? 'read' : 'unread'}
                        onChange={(event) => onChangeRead(inquiry, event.target.value === 'read')}
                      >
                        <option value="read">read</option>
                        <option value="unread">unread</option>
                      </select>
                    </td>
                    <td style={cellStyle} className="text-center!">
                      <button type="button" className="btn btn-success btn-sm" onClick={() => onShowDetails(inquiry)}>
                        <Eye size={14} /> Details
                      </button>
                    </td>
                    <td style={cellStyle}>
                      <button
                        type="button"
                        className="btn btn-success btn-sm whitespace-nowrap"
                        onClick={() => openWhatsApp(inquiry)}
                        title="Send a WhatsApp message"
                      >
                        <MessageCircle size={14} /> {inquiry.country_code} {inquiry.phone}
                      </button>
                    </td>
                    <td style={cellStyle} className="text-center!">
                      <button type="button" className="btn btn-success btn-sm" onClick={() => onDelete(inquiry)} aria-label="Delete">
                        <Trash size={14} />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {inquiries && <Pagination meta={inquiries.meta} onPageChange={onPageChange} />}
      </div>
    </div>
  )
}
