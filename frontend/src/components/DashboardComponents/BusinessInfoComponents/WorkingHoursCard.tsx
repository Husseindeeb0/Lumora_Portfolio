import { useState, type FormEvent } from 'react'
import { Check, Trash } from 'lucide-react'
import Modal from '../../Shared/Modal'
import { confirmDelete, showError, showSuccess } from '../../Shared/AlertDialog'
import {
  useCreateWorkingHourMutation,
  useDeleteWorkingHourMutation,
  useGetWorkingHoursQuery,
  useUpdateWorkingHourMutation,
} from '../../../clients/workingHourApi'
import { getErrorMessage } from '../../../store'
import { WEEKDAYS, type CreateWorkingHourRequest, type WorkingHour } from '../../../types/workingHourTypes'
import { validateWorkingHour } from '../../../validators/workingHourValidator'
import CardActions from './CardActions'

function dayName(day: number): string {
  return WEEKDAYS.find((weekday) => weekday.day === day)?.name ?? `Day ${day}`
}

interface HoursFieldsProps {
  value: CreateWorkingHourRequest
  usedDays: number[]
  onChange: (value: CreateWorkingHourRequest) => void
}

/** Day + start + end time. A day that already has hours cannot be picked twice. */
function HoursFields({ value, usedDays, onChange }: HoursFieldsProps) {
  return (
    <>
      <select
        className="form-select"
        value={value.day || ''}
        onChange={(event) => onChange({ ...value, day: Number(event.target.value) })}
        aria-label="Day"
      >
        <option value="">Select a day</option>
        {WEEKDAYS.map(({ day, name }) => (
          <option key={day} value={day} disabled={day !== value.day && usedDays.includes(day)}>
            {name}
          </option>
        ))}
      </select>
      <input
        type="time"
        className="form-control"
        value={value.opens_at}
        onChange={(event) => onChange({ ...value, opens_at: event.target.value })}
        aria-label="Start Time"
      />
      <input
        type="time"
        className="form-control"
        value={value.closes_at}
        onChange={(event) => onChange({ ...value, closes_at: event.target.value })}
        aria-label="End Time"
      />
    </>
  )
}

function WorkingHourRow({ hour, usedDays, onSave, onDelete }: { hour: WorkingHour; usedDays: number[]; onSave: (value: CreateWorkingHourRequest) => Promise<void>; onDelete: () => void }) {
  const [value, setValue] = useState<CreateWorkingHourRequest>({ day: hour.day, opens_at: hour.opens_at, closes_at: hour.closes_at })
  const [error, setError] = useState<string>()
  const changed = value.day !== hour.day || value.opens_at !== hour.opens_at || value.closes_at !== hour.closes_at

  const save = async () => {
    const valueError = validateWorkingHour(value)
    setError(valueError)
    if (!valueError) {
      await onSave(value)
    }
  }

  return (
    <div className="mb-3">
      <div className="grid grid-cols-[1fr_1fr_1fr_auto_auto] items-center gap-2">
        <HoursFields value={value} usedDays={usedDays} onChange={setValue} />
        <button type="button" className="btn btn-success btn-sm h-9.5" onClick={save} disabled={!changed} aria-label="Save" title="Save">
          <Check size={16} />
        </button>
        <button type="button" className="btn btn-danger btn-sm h-9.5" onClick={onDelete} aria-label="Delete" title="Delete">
          <Trash size={16} />
        </button>
      </div>
      {error && <div className="form-error">{error}</div>}
    </div>
  )
}

const EMPTY_HOURS: CreateWorkingHourRequest = { day: 0, opens_at: '', closes_at: '' }

/** Opening hours per weekday; a day without hours is closed. */
export default function WorkingHoursCard() {
  const { data: hours = [] } = useGetWorkingHoursQuery()
  const [createHour, { isLoading: isCreating }] = useCreateWorkingHourMutation()
  const [updateHour] = useUpdateWorkingHourMutation()
  const [deleteHour] = useDeleteWorkingHourMutation()
  const [addOpen, setAddOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [newHours, setNewHours] = useState<CreateWorkingHourRequest>(EMPTY_HOURS)
  const [addError, setAddError] = useState<string>()

  const sorted = [...hours].sort((a, b) => a.day - b.day)
  const usedDays = hours.map((hour) => hour.day)

  const openAdd = () => {
    setNewHours(EMPTY_HOURS)
    setAddError(undefined)
    setAddOpen(true)
  }

  const handleAdd = async (event: FormEvent) => {
    event.preventDefault()
    const valueError = validateWorkingHour(newHours)
    setAddError(valueError)
    if (valueError) {
      return
    }
    try {
      await createHour(newHours).unwrap()
      setAddOpen(false)
      showSuccess('Working hours added')
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  const handleSave = async (hour: WorkingHour, value: CreateWorkingHourRequest) => {
    try {
      await updateHour({ working_hour_id: hour.working_hour_id, ...value }).unwrap()
      showSuccess('Saved')
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  const handleDelete = async (hour: WorkingHour) => {
    if (!(await confirmDelete(`${dayName(hour.day)} will show as closed.`))) {
      return
    }
    try {
      await deleteHour(hour.working_hour_id).unwrap()
      showSuccess('Deleted!')
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  return (
    <div className="info-card">
      <h5 className="info-card-title">Working Hours</h5>
      <ul className="info-card-text">
        {sorted.length === 0 && <li className="text-[#999] italic">No working hours yet.</li>}
        {sorted.map((hour) => (
          <li key={hour.working_hour_id}>
            {dayName(hour.day)}: {hour.opens_at}-{hour.closes_at}
          </li>
        ))}
      </ul>
      <CardActions onAdd={openAdd} onEdit={() => setEditOpen(true)} />

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Working Hours" centered>
        {usedDays.length === WEEKDAYS.length ? (
          <p className="text-[#666]">Every day has working hours already.</p>
        ) : (
          <form onSubmit={handleAdd} noValidate>
            <div className="grid gap-3">
              <HoursFields value={newHours} usedDays={usedDays} onChange={setNewHours} />
            </div>
            <small className="mt-1 block text-[#6c757d]">Day, start time and end time.</small>
            {addError && <div className="form-error">{addError}</div>}
            <button type="submit" className="btn btn-primary mt-3 w-full" disabled={isCreating}>
              Add
            </button>
          </form>
        )}
      </Modal>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Working Hours" size="lg">
        {sorted.length === 0 && <p className="text-[#999]">No working hours yet.</p>}
        {sorted.length > 0 && (
          <div className="mb-1 grid grid-cols-[1fr_1fr_1fr_auto_auto] gap-2 text-sm font-semibold text-[#8b3dd8]">
            <span>Day</span>
            <span>Start</span>
            <span>End</span>
          </div>
        )}
        {sorted.map((hour) => (
          <WorkingHourRow
            key={`${hour.working_hour_id}-${hour.day}-${hour.opens_at}-${hour.closes_at}`}
            hour={hour}
            usedDays={usedDays}
            onSave={(value) => handleSave(hour, value)}
            onDelete={() => handleDelete(hour)}
          />
        ))}
      </Modal>
    </div>
  )
}
