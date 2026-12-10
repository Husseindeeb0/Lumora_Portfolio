import { useState, type FormEvent } from 'react'
import { Phone as PhoneIcon } from 'lucide-react'
import Modal from '../../Shared/Modal'
import { confirmDelete, showError, showSuccess } from '../../Shared/AlertDialog'
import {
  useCreatePhoneMutation,
  useDeletePhoneMutation,
  useGetPhonesQuery,
  useReorderPhonesMutation,
  useUpdatePhoneMutation,
} from '../../../clients/phoneApi'
import { getErrorMessage } from '../../../store'
import type { Phone } from '../../../types/phoneTypes'
import { validatePhone } from '../../../validators/phoneValidator'
import CardActions from './CardActions'
import EditableTextRow from './EditableTextRow'

/** The phone numbers; the radio button marks the primary one (exactly one while phones exist). */
export default function PhonesCard() {
  const { data: phones = [] } = useGetPhonesQuery()
  const [createPhone, { isLoading: isCreating }] = useCreatePhoneMutation()
  const [updatePhone, { isLoading: isUpdating }] = useUpdatePhoneMutation()
  const [reorderPhones, { isLoading: isReordering }] = useReorderPhonesMutation()
  const [deletePhone] = useDeletePhoneMutation()
  const [addOpen, setAddOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [number, setNumber] = useState('')
  const [isPrimary, setIsPrimary] = useState(false)
  const [addError, setAddError] = useState<string>()

  const ids = phones.map((phone) => phone.phone_id)

  const openAdd = () => {
    setNumber('')
    setIsPrimary(false)
    setAddError(undefined)
    setAddOpen(true)
  }

  const handleAdd = async (event: FormEvent) => {
    event.preventDefault()
    const numberError = validatePhone(number)
    setAddError(numberError)
    if (numberError) {
      return
    }
    try {
      await createPhone({ number: number.trim(), is_primary: isPrimary }).unwrap()
      setAddOpen(false)
      showSuccess('Phone added')
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  const makePrimary = async (phone: Phone) => {
    try {
      await updatePhone({ phone_id: phone.phone_id, number: phone.number, is_primary: true }).unwrap()
      showSuccess('Primary phone updated')
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  const handleSave = async (phone: Phone, value: string) => {
    try {
      await updatePhone({ phone_id: phone.phone_id, number: value, is_primary: phone.is_primary }).unwrap()
      showSuccess('Saved')
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  const handleDelete = async (phone: Phone) => {
    if (!(await confirmDelete(`${phone.number} will be deleted.`))) {
      return
    }
    try {
      await deletePhone(phone.phone_id).unwrap()
      showSuccess('Deleted!')
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  const handleReorder = async (newIds: number[]) => {
    try {
      await reorderPhones({ ids: newIds }).unwrap()
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  return (
    <div className="info-card">
      <h5 className="info-card-title">Phones</h5>
      <div className="info-card-text">
        {phones.length === 0 && <div className="text-[#999] italic">No phones yet.</div>}
        {phones.map((phone) => (
          <label key={phone.phone_id} className="mb-2 flex cursor-pointer items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <PhoneIcon size={15} className="text-[#8b3dd8]" /> {phone.number}
            </span>
            <input
              type="radio"
              name="primary_phone"
              className="size-4 accent-[#a173f7]"
              checked={phone.is_primary}
              disabled={isUpdating}
              onChange={() => makePrimary(phone)}
              title="Primary phone"
            />
          </label>
        ))}
        {phones.length > 0 && <small className="text-[#8b6d9c]">The selected number is the primary one.</small>}
      </div>
      <CardActions onAdd={openAdd} onEdit={() => setEditOpen(true)} />

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Phone" centered>
        <form onSubmit={handleAdd} noValidate>
          <label className="form-label font-semibold">Phone Number</label>
          <input className="form-control" placeholder="+232 72 888 444" value={number} onChange={(event) => setNumber(event.target.value)} />
          {addError && <div className="form-error">{addError}</div>}
          <label className="mt-3 flex cursor-pointer items-center gap-2">
            <input type="checkbox" className="accent-[#a173f7]" checked={isPrimary} onChange={(event) => setIsPrimary(event.target.checked)} />
            Primary phone
          </label>
          <button type="submit" className="btn btn-primary mt-3 w-full" disabled={isCreating}>
            Add Phone
          </button>
        </form>
      </Modal>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Phones" size="lg">
        {phones.length === 0 && <p className="text-[#999]">No phones yet.</p>}
        {phones.map((phone, index) => (
          <EditableTextRow
            key={`${phone.phone_id}-${phone.number}`}
            label={`Phone #${index + 1}${phone.is_primary ? ' (primary)' : ''}`}
            value={phone.number}
            validate={validatePhone}
            onSave={(value) => handleSave(phone, value)}
            onDelete={() => handleDelete(phone)}
            reorder={{ ids, index, onReorder: handleReorder, disabled: isReordering }}
          />
        ))}
      </Modal>
    </div>
  )
}
