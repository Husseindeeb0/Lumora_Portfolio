import { FileText } from 'lucide-react'
import Modal from '../../Shared/Modal'
import type { Inquiry } from '../../../types/inquiryTypes'
import { formatDateTime } from './InquiriesTable'

interface InquiryDetailsModalProps {
  inquiry: Inquiry | null
  onClose: () => void
}

/** "Order Details": everything the visitor sent in the contact form. */
export default function InquiryDetailsModal({ inquiry, onClose }: InquiryDetailsModalProps) {
  const rows: [string, string][] = inquiry
    ? [
        ['Name', inquiry.name],
        ['Email', inquiry.email],
        ['Phone', `${inquiry.country_code} ${inquiry.phone}`],
        ['Service', inquiry.spa_service?.name ?? '—'],
        ['Date', formatDateTime(inquiry.created_at)],
        ['Status', inquiry.is_read ? 'read' : 'unread'],
      ]
    : []

  return (
    <Modal
      open={inquiry !== null}
      onClose={onClose}
      size="lg"
      title={
        <span className="flex items-center gap-2">
          <FileText size={18} /> Order Details
        </span>
      }
      headerStyle={{ background: '#ffe6ed', color: '#333', borderBottom: '2px solid #ffd6e5' }}
      footer={
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Close
        </button>
      }
    >
      {inquiry && (
        <>
          <table className="data-table mb-4! min-w-0!">
            <tbody>
              {rows.map(([label, value]) => (
                <tr key={label}>
                  <th className="w-35 bg-[#fff2f6]">{label}</th>
                  <td className="break-all">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h6 className="mb-2 font-bold text-[#3a0b4a]">Message</h6>
          <p className="rounded-lg bg-[#fff9fb] p-3 wrap-break-word whitespace-pre-line text-[#333]">{inquiry.message}</p>
        </>
      )}
    </Modal>
  )
}
