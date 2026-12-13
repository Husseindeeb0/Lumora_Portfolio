import { useState, type FormEvent } from 'react'
import Modal from '../../Shared/Modal'
import { showError, showSuccess } from '../../Shared/AlertDialog'
import ImageFileInput from '../Shared/ImageFileInput'
import InputGroup from '../Shared/InputGroup'
import { useCreateSpaServiceMutation, useGetSpaServiceQuery, useUpdateSpaServiceMutation } from '../../../clients/spaServiceApi'
import { getErrorMessage } from '../../../store'
import type { SpaService } from '../../../types/spaServiceTypes'
import { hasErrors, type FormErrors } from '../../../validators/sharedValidator'
import { validateSpaService, type SpaServiceForm } from '../../../validators/spaServiceValidator'

interface SpaServiceFormModalProps {
  open: boolean
  /** null = add a service, an ID = edit that service (a page on the live site, a window here). */
  spaServiceId: number | null
  onClose: () => void
}

const EMPTY_FORM: SpaServiceForm = { name: '', short_description: '', long_description: '', main_image: null, side_image: null }

export default function SpaServiceFormModal({ open, spaServiceId, onClose }: SpaServiceFormModalProps) {
  const isNew = spaServiceId === null
  // The list has no side image or long description, so editing loads the full service first.
  const { data: service } = useGetSpaServiceQuery(spaServiceId ?? 0, { skip: !open || isNew })

  return (
    <Modal open={open} onClose={onClose} title={isNew ? 'Add Service' : 'Edit Service'} size={isNew ? 'sm' : 'lg'}>
      {isNew || service?.spa_service_id === spaServiceId ? (
        <SpaServiceFormBody editing={isNew ? null : service!} onClose={onClose} />
      ) : (
        <p className="text-center text-[#888]">Loading...</p>
      )}
    </Modal>
  )
}

/** Mounted each time the window opens (and once the service is loaded), so it starts from its current values. */
function SpaServiceFormBody({ editing, onClose }: { editing: SpaService | null; onClose: () => void }) {
  const [createService, { isLoading: isCreating }] = useCreateSpaServiceMutation()
  const [updateService, { isLoading: isUpdating }] = useUpdateSpaServiceMutation()
  const [form, setForm] = useState<SpaServiceForm>(
    editing
      ? {
          name: editing.name,
          short_description: editing.short_description,
          long_description: editing.long_description ?? '',
          main_image: null,
          side_image: null,
        }
      : EMPTY_FORM,
  )
  const [errors, setErrors] = useState<FormErrors<SpaServiceForm>>({})
  const isNew = editing === null

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const formErrors = validateSpaService(form, isNew)
    setErrors(formErrors)
    if (hasErrors(formErrors)) {
      return
    }

    const longDescription = form.long_description.trim() === '' ? null : form.long_description

    try {
      if (editing) {
        // PATCH: only what changed is sent; an emptied long description is sent as null.
        await updateService({
          spa_service_id: editing.spa_service_id,
          name: form.name !== editing.name ? form.name : undefined,
          short_description: form.short_description !== editing.short_description ? form.short_description : undefined,
          long_description: longDescription !== editing.long_description ? longDescription : undefined,
          main_image: form.main_image ?? undefined,
          side_image: form.side_image ?? undefined,
        }).unwrap()
        showSuccess('Service updated')
      } else {
        await createService({
          name: form.name,
          short_description: form.short_description,
          long_description: longDescription,
          main_image: form.main_image!,
          side_image: form.side_image!,
        }).unwrap()
        showSuccess('Service added')
      }
      onClose()
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  const isSaving = isCreating || isUpdating

  return (
    <form onSubmit={handleSubmit} noValidate>
      <InputGroup label="Service Name" error={errors.name}>
        <input className="form-control" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
      </InputGroup>
      <InputGroup label="Description" error={errors.short_description}>
        <textarea
          className="form-control"
          rows={2}
          value={form.short_description}
          onChange={(event) => setForm({ ...form, short_description: event.target.value })}
        />
      </InputGroup>
      <InputGroup label="Long Description" error={errors.long_description}>
        <textarea
          className="form-control"
          rows={4}
          placeholder="Optional: shown on the service's own page"
          value={form.long_description}
          onChange={(event) => setForm({ ...form, long_description: event.target.value })}
        />
      </InputGroup>

      {editing ? (
        <div className="mb-3 flex flex-wrap gap-6">
          <div>
            <div className="form-label">Current Main Image</div>
            <img loading="lazy" src={editing.main_image_url} alt="" className="h-30 w-37.5 rounded-lg object-cover" />
          </div>
          <div>
            <div className="form-label">Current Side Image</div>
            <img loading="lazy" src={editing.side_image_url} alt="" className="h-30 w-37.5 rounded-lg object-cover" />
          </div>
        </div>
      ) : (
        <div className="mb-3 rounded-md border-l-4 border-[#0dcaf0] bg-[#e7f8fc] px-3 py-2 text-sm text-[#055160]">
          <strong>Both images are required.</strong> Recommended size: 1200 × 800 pixels each.
        </div>
      )}
      <InputGroup label="Main Image" error={errors.main_image}>
        <ImageFileInput onChange={(file) => setForm({ ...form, main_image: file })} />
      </InputGroup>
      <InputGroup label="Side Image" error={errors.side_image}>
        <ImageFileInput onChange={(file) => setForm({ ...form, side_image: file })} />
      </InputGroup>
      {editing && <small className="-mt-2 mb-3 block text-[#6c757d]">Recommended size: 1200 × 800 px. Leave empty to keep the current image.</small>}

      <div className="-mx-4 -mb-4 flex justify-end gap-2 border-t border-[#dee2e6] p-3">
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Close
        </button>
        <button type="submit" className="btn btn-success" disabled={isSaving}>
          {isSaving ? 'Saving...' : isNew ? 'Add' : 'Save changes'}
        </button>
      </div>
    </form>
  )
}
