import { useState, type FormEvent } from 'react'
import { Mail, MapPin } from 'lucide-react'
import Modal from '../../Shared/Modal'
import { confirmDelete, showError, showSuccess } from '../../Shared/AlertDialog'
import {
  useCreateContactDetailMutation,
  useDeleteContactDetailMutation,
  useGetContactDetailsQuery,
  useReorderContactDetailsMutation,
  useUpdateContactDetailMutation,
} from '../../../clients/contactDetailApi'
import { getErrorMessage } from '../../../store'
import type { ContactDetail, ContactDetailType } from '../../../types/contactDetailTypes'
import { validateContactDetail } from '../../../validators/contactDetailValidator'
import CardActions from './CardActions'
import EditableTextRow from './EditableTextRow'

const GROUPS: { type: ContactDetailType; label: string; icon: typeof MapPin }[] = [
  { type: 'location', label: 'Location', icon: MapPin },
  { type: 'email', label: 'Email', icon: Mail },
]

/** "Contact Info": the locations and emails. */
export default function ContactDetailsCard() {
  const { data: details = [] } = useGetContactDetailsQuery()
  const [createDetail, { isLoading: isCreating }] = useCreateContactDetailMutation()
  const [updateDetail] = useUpdateContactDetailMutation()
  const [reorderDetails, { isLoading: isReordering }] = useReorderContactDetailsMutation()
  const [deleteDetail] = useDeleteContactDetailMutation()
  const [addOpen, setAddOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [newType, setNewType] = useState<ContactDetailType>('location')
  const [newValue, setNewValue] = useState('')
  const [addError, setAddError] = useState<string>()

  const byType = (type: ContactDetailType) => details.filter((detail) => detail.type === type)

  const openAdd = () => {
    setNewType('location')
    setNewValue('')
    setAddError(undefined)
    setAddOpen(true)
  }

  const handleAdd = async (event: FormEvent) => {
    event.preventDefault()
    const valueError = validateContactDetail(newType, newValue)
    setAddError(valueError)
    if (valueError) {
      return
    }
    try {
      await createDetail({ type: newType, value: newValue.trim() }).unwrap()
      setAddOpen(false)
      showSuccess('Added')
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  const handleSave = async (detail: ContactDetail, value: string) => {
    try {
      await updateDetail({ contact_detail_id: detail.contact_detail_id, type: detail.type, value }).unwrap()
      showSuccess('Saved')
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  const handleDelete = async (detail: ContactDetail) => {
    if (!(await confirmDelete(`"${detail.value}" will be deleted.`))) {
      return
    }
    try {
      await deleteDetail(detail.contact_detail_id).unwrap()
      showSuccess('Deleted!')
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  /** Locations and emails share one order; moving inside one group keeps the other group's IDs. */
  const handleReorder = async (type: ContactDetailType, groupIds: number[]) => {
    const otherIds = details.filter((detail) => detail.type !== type).map((detail) => detail.contact_detail_id)
    try {
      await reorderDetails({ ids: [...otherIds, ...groupIds] }).unwrap()
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  return (
    <div className="info-card">
      <h5 className="info-card-title">Contact Info</h5>
      <div className="info-card-text">
        {GROUPS.map(({ type, label, icon: Icon }) => (
          <div key={type} className="mb-3">
            <strong className="flex items-center gap-1.5 font-semibold text-[#8b3dd8]">
              <Icon size={15} /> {label}:
            </strong>
            <div className="mt-1 wrap-break-word">
              {byType(type).length === 0 && <div className="text-[#999] italic">None yet.</div>}
              {byType(type).map((detail) => (
                <div key={detail.contact_detail_id}>{detail.value}</div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <CardActions onAdd={openAdd} onEdit={() => setEditOpen(true)} />

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Contact Info" centered>
        <form onSubmit={handleAdd} noValidate>
          <label className="form-label font-semibold">Type</label>
          <select className="form-select mb-3" value={newType} onChange={(event) => setNewType(event.target.value as ContactDetailType)}>
            <option value="location">Location</option>
            <option value="email">Email</option>
          </select>
          <label className="form-label font-semibold">{newType === 'email' ? 'Email' : 'Location'}</label>
          <input
            className="form-control"
            type={newType === 'email' ? 'email' : 'text'}
            value={newValue}
            onChange={(event) => setNewValue(event.target.value)}
          />
          {addError && <div className="form-error">{addError}</div>}
          <button type="submit" className="btn btn-primary mt-3 w-full" disabled={isCreating}>
            Add
          </button>
        </form>
      </Modal>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Contact Info" size="lg">
        {GROUPS.map(({ type, label }) => {
          const group = byType(type)
          const ids = group.map((detail) => detail.contact_detail_id)

          return (
            <div key={type} className="mb-4">
              <h6 className="mb-2 font-bold text-[#8b3dd8]">{label}s</h6>
              {group.length === 0 && <p className="text-[#999]">None yet.</p>}
              {group.map((detail, index) => (
                <EditableTextRow
                  key={`${detail.contact_detail_id}-${detail.value}`}
                  value={detail.value}
                  validate={(value) => validateContactDetail(type, value)}
                  onSave={(value) => handleSave(detail, value)}
                  onDelete={() => handleDelete(detail)}
                  reorder={{ ids, index, onReorder: (newIds) => handleReorder(type, newIds), disabled: isReordering }}
                />
              ))}
            </div>
          )
        })}
      </Modal>
    </div>
  )
}
