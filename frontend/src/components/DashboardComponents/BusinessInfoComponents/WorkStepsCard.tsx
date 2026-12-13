import { useState, type FormEvent } from 'react'
import { ImageOff, SquarePen } from 'lucide-react'
import Modal from '../../Shared/Modal'
import { showError, showSuccess } from '../../Shared/AlertDialog'
import ImageFileInput from '../Shared/ImageFileInput'
import { useGetWorkStepsQuery, useUpdateWorkStepMutation } from '../../../clients/workStepApi'
import { getErrorMessage } from '../../../store'
import type { WorkStep } from '../../../types/workStepTypes'
import { hasErrors, type FormErrors } from '../../../validators/sharedValidator'
import { validateWorkStep, type WorkStepForm } from '../../../validators/workStepValidator'

/** Mounted each time the edit window opens, so it starts from the step's current values. */
function WorkStepEditForm({ step, onClose }: { step: WorkStep; onClose: () => void }) {
  const [form, setForm] = useState<WorkStepForm>({ title: step.title, description: step.description, image: null })
  const [errors, setErrors] = useState<FormErrors<WorkStepForm>>({})
  const [updateStep, { isLoading }] = useUpdateWorkStepMutation()

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const formErrors = validateWorkStep(form)
    setErrors(formErrors)
    if (hasErrors(formErrors)) {
      return
    }
    try {
      await updateStep({
        work_step_id: step.work_step_id,
        title: form.title,
        description: form.description,
        image: form.image ?? undefined,
      }).unwrap()
      showSuccess('Step updated')
      onClose()
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label className="form-label">Step Title</label>
      <input className="form-control" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
      {errors.title && <div className="form-error">{errors.title}</div>}
      <label className="form-label mt-2">Description</label>
      <textarea
        className="form-control"
        rows={3}
        value={form.description}
        onChange={(event) => setForm({ ...form, description: event.target.value })}
      />
      {errors.description && <div className="form-error">{errors.description}</div>}
      <label className="form-label mt-2">Image</label>
      <ImageFileInput onChange={(image) => setForm({ ...form, image })} />
      <small className="text-[#6c757d]">Recommended size: 800 × 800 px (square). Leave empty to keep the current image.</small>
      {errors.image && <div className="form-error">{errors.image}</div>}
      <div className="-mx-4 mt-4 -mb-4 flex justify-end gap-2 border-t border-[#dee2e6] p-3">
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={isLoading}>
          {isLoading ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  )
}

/** The three predefined "how it works" steps of the homepage (edit only). */
export default function WorkStepsCard() {
  const { data: steps = [] } = useGetWorkStepsQuery()
  const [editing, setEditing] = useState<WorkStep | null>(null)

  return (
    <div className="info-card">
      <h5 className="info-card-title">Work Steps</h5>
      <div className="mt-4 grid grid-cols-1 gap-5">
        {steps.map((step) => (
          <div
            key={step.work_step_id}
            className="group overflow-hidden rounded-2xl bg-white shadow-[0_3px_8px_rgba(0,0,0,0.1)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_5px_15px_rgba(0,0,0,0.15)]"
          >
            <div className="relative h-35 w-full overflow-hidden">
              {step.image_url ? (
                <img loading="lazy" src={step.image_url} alt={step.title} className="size-full object-cover transition duration-300 group-hover:scale-105" />
              ) : (
                <div className="flex size-full items-center justify-center bg-[#f7eefa] text-[#b9a3c9]">
                  <ImageOff size={28} />
                </div>
              )}
              <button
                type="button"
                className="absolute top-2 right-2 cursor-pointer rounded-lg bg-white/85 px-2 py-1.5 text-[#7a3dc2] transition hover:bg-white hover:text-[#5e2ca5]"
                onClick={() => setEditing(step)}
                aria-label="Edit step"
              >
                <SquarePen size={14} />
              </button>
            </div>
            <div className="p-3">
              <h6 className="mb-1 text-base font-semibold text-[#4c1d95]">{step.title}</h6>
              <p className="text-sm text-[#5b3a91] opacity-90">{step.description}</p>
            </div>
          </div>
        ))}
      </div>

      <Modal open={editing !== null} onClose={() => setEditing(null)} title="Edit Step">
        {editing && <WorkStepEditForm step={editing} onClose={() => setEditing(null)} />}
      </Modal>
    </div>
  )
}
