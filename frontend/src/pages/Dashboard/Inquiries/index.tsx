import { useEffect, useRef, useState } from 'react'
import { ShoppingBag } from 'lucide-react'
import PageHeader from '../../../components/DashboardComponents/Shared/PageHeader'
import InquiriesTable from '../../../components/DashboardComponents/InquiriesComponents/InquiriesTable'
import InquiryDetailsModal from '../../../components/DashboardComponents/InquiriesComponents/InquiryDetailsModal'
import { confirmDelete, showAlert, showError, showSuccess } from '../../../components/Shared/AlertDialog'
import { useDeleteInquiryMutation, useGetInquiriesQuery, useUpdateInquiryMutation } from '../../../clients/inquiryApi'
import { getErrorMessage } from '../../../store'
import type { Inquiry } from '../../../types/inquiryTypes'

type ReadFilter = '' | 'read' | 'unread'

/** "Contacts" in the sidebar: the messages of the public contact form. */
export default function Inquiries() {
  const [page, setPage] = useState(1)
  const [readFilter, setReadFilter] = useState<ReadFilter>('')
  const [nameInput, setNameInput] = useState('')
  const [nameFilter, setNameFilter] = useState('')
  const [highlightUnread, setHighlightUnread] = useState(false)
  const [selected, setSelected] = useState<Inquiry | null>(null)

  // Search after the admin stops typing, not on every key.
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setNameFilter(nameInput.trim())
      setPage(1)
    }, 400)

    return () => window.clearTimeout(timeout)
  }, [nameInput])

  const { data: inquiries, isFetching } = useGetInquiriesQuery({
    page: page > 1 ? page : undefined,
    is_read: readFilter === '' ? undefined : readFilter === 'read',
    name: nameFilter || undefined,
  })
  // Same request as the sidebar badge, so it is not sent twice.
  const { data: unread } = useGetInquiriesQuery({ is_read: false })
  const [updateInquiry] = useUpdateInquiryMutation()
  const [deleteInquiry] = useDeleteInquiryMutation()

  const unreadCount = unread?.meta.total ?? 0
  const alertShown = useRef(false)
  useEffect(() => {
    if (alertShown.current || unreadCount === 0) {
      return
    }

    alertShown.current = true
    showAlert({
      icon: 'info',
      title: '📩 New Contact Messages!',
      text: (
        <p>
          You have <strong>{unreadCount}</strong> new message{unreadCount > 1 ? 's' : ''} pending review.
        </p>
      ),
      showCancelButton: true,
      confirmButtonText: 'View now',
      cancelButtonText: 'Later',
      confirmButtonColor: '#de96c0',
      background: '#fff9fb',
      color: '#b83b6a',
      backdrop: 'rgba(255,192,203,0.25)',
    }).then(({ isConfirmed }) => setHighlightUnread(isConfirmed))
  }, [unreadCount])

  const changeRead = async (inquiry: Inquiry, isRead: boolean) => {
    try {
      await updateInquiry({ inquiry_id: inquiry.inquiry_id, is_read: isRead }).unwrap()
      showAlert({ icon: 'success', title: 'Status Updated!', text: 'Customer status has been saved.', timer: 1500, showConfirmButton: false })
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  const handleDelete = async (inquiry: Inquiry) => {
    if (!(await confirmDelete('This message will be permanently deleted.'))) {
      return
    }

    try {
      await deleteInquiry(inquiry.inquiry_id).unwrap()
      if (inquiries?.data.length === 1 && page > 1) {
        setPage(page - 1)
      }
      showSuccess('Message deleted!')
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  return (
    <div>
      <PageHeader title="Customers" icon={ShoppingBag} />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="statusFilter" className="font-bold">
            Filter by Status:
          </label>
          <select
            id="statusFilter"
            className="form-select w-auto!"
            value={readFilter}
            onChange={(event) => {
              setReadFilter(event.target.value as ReadFilter)
              setPage(1)
            }}
          >
            <option value="">All</option>
            <option value="unread">unread</option>
            <option value="read">read</option>
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="nameFilter" className="font-bold">
            Filter by Customer Name:
          </label>
          <input
            id="nameFilter"
            className="form-control w-auto!"
            placeholder="Search Customer..."
            value={nameInput}
            onChange={(event) => setNameInput(event.target.value)}
          />
        </div>
      </div>

      <InquiriesTable
        inquiries={inquiries}
        isFetching={isFetching}
        highlightUnread={highlightUnread}
        onPageChange={setPage}
        onChangeRead={changeRead}
        onShowDetails={setSelected}
        onDelete={handleDelete}
      />

      <InquiryDetailsModal inquiry={selected} onClose={() => setSelected(null)} />
    </div>
  )
}
