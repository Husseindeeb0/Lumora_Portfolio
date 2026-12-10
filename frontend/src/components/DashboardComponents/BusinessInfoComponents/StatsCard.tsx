import { useState, type FormEvent } from 'react'
import { SquarePen } from 'lucide-react'
import Modal from '../../Shared/Modal'
import { showError, showSuccess } from '../../Shared/AlertDialog'
import { useGetStatsQuery, useUpdateStatsMutation } from '../../../clients/statApi'
import { getErrorMessage } from '../../../store'
import type { StatKey } from '../../../types/statTypes'
import type { FormErrors } from '../../../validators/sharedValidator'
import { hasErrors } from '../../../validators/sharedValidator'
import { validateStats, type StatsForm } from '../../../validators/statValidator'

/** The four predefined numbers, in the order and with the labels of the live dashboard. */
const STAT_LABELS: Record<StatKey, string> = {
  skilled_therapists: 'Skilled therapists',
  personalized_experiences: 'Personalized experiences',
  beauty_categories: 'Beauty categories',
  premium_brands: 'Premium brands',
}
const STAT_KEYS = Object.keys(STAT_LABELS) as StatKey[]

export default function StatsCard() {
  const { data: stats = [] } = useGetStatsQuery()
  const [updateStats, { isLoading }] = useUpdateStatsMutation()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<StatsForm>({ skilled_therapists: '', personalized_experiences: '', beauty_categories: '', premium_brands: '' })
  const [errors, setErrors] = useState<FormErrors<StatsForm>>({})

  const valueOf = (key: StatKey) => stats.find((stat) => stat.key === key)?.value ?? 0

  const openModal = () => {
    setForm(Object.fromEntries(STAT_KEYS.map((key) => [key, String(valueOf(key))])) as StatsForm)
    setErrors({})
    setOpen(true)
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const formErrors = validateStats(form)
    setErrors(formErrors)
    if (hasErrors(formErrors)) {
      return
    }
    try {
      // PUT: all four values together.
      await updateStats(Object.fromEntries(STAT_KEYS.map((key) => [key, Number(form[key])])) as Record<StatKey, number>).unwrap()
      setOpen(false)
      showSuccess('Stats updated')
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  return (
    <div className="info-card">
      <div className="mb-2 flex items-center justify-between">
        <h5 className="info-card-title m-0!">Stats Section</h5>
        <button type="button" className="info-icon-btn" onClick={openModal} aria-label="Edit stats" title="Edit stats">
          <SquarePen size={16} />
        </button>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-[15px]">
        {STAT_KEYS.map((key) => (
          <div key={key} className="service-box">
            <p>
              <strong>{STAT_LABELS[key]} :</strong> {valueOf(key)}
            </p>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Edit Stats">
        <form onSubmit={handleSubmit} noValidate>
          {STAT_KEYS.map((key) => (
            <div key={key} className="mb-3">
              <label className="form-label">{STAT_LABELS[key]}</label>
              <input
                type="number"
                min={0}
                className="form-control"
                value={form[key]}
                onChange={(event) => setForm({ ...form, [key]: event.target.value })}
              />
              {errors[key] && <div className="form-error">{errors[key]}</div>}
            </div>
          ))}
          <div className="-mx-4 -mb-4 flex justify-end border-t border-[#dee2e6] p-3">
            <button type="submit" className="btn btn-primary" disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
