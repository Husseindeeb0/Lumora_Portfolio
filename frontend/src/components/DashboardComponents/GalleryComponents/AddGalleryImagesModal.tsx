import { useState, type FormEvent } from 'react'
import Modal from '../../Shared/Modal'
import { showAlert, showError } from '../../Shared/AlertDialog'
import { useCreateGalleryImageMutation } from '../../../clients/galleryImageApi'
import { useGetSpaServicesQuery } from '../../../clients/spaServiceApi'
import { getErrorMessage } from '../../../store'
import { validateGalleryImages, type GalleryImagesForm } from '../../../validators/galleryImageValidator'
import { hasErrors, type FormErrors } from '../../../validators/sharedValidator'

interface AddGalleryImagesModalProps {
  open: boolean
  onClose: () => void
}

const EMPTY_FORM: GalleryImagesForm = { spa_service_id: null, images: [] }

/**
 * Several images for one service. The backend takes one image per request (each is converted and
 * uploaded on its own), so the images are sent one after the other.
 */
export default function AddGalleryImagesModal({ open, onClose }: AddGalleryImagesModalProps) {
  // While uploading, the window cannot be closed (the form disables its buttons too).
  const [isUploading, setIsUploading] = useState(false)

  return (
    <Modal open={open} onClose={isUploading ? () => undefined : onClose} title="Add Images">
      <AddGalleryImagesForm onClose={onClose} onUploadingChange={setIsUploading} />
    </Modal>
  )
}

/** Mounted each time the window opens, so it starts empty. */
function AddGalleryImagesForm({ onClose, onUploadingChange }: { onClose: () => void; onUploadingChange: (isUploading: boolean) => void }) {
  const { data: services } = useGetSpaServicesQuery()
  const [createImage] = useCreateGalleryImageMutation()
  const [form, setForm] = useState<GalleryImagesForm>(EMPTY_FORM)
  const [errors, setErrors] = useState<FormErrors<GalleryImagesForm>>({})
  const [progress, setProgress] = useState<number | null>(null)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const formErrors = validateGalleryImages(form)
    setErrors(formErrors)
    if (hasErrors(formErrors) || form.spa_service_id === null) {
      return
    }

    const failures: string[] = []
    onUploadingChange(true)
    for (const [index, image] of form.images.entries()) {
      setProgress(index + 1)
      try {
        await createImage({ spa_service_id: form.spa_service_id, image }).unwrap()
      } catch (error) {
        failures.push(`${image.name}: ${getErrorMessage(error)}`)
      }
    }
    setProgress(null)
    onUploadingChange(false)

    if (failures.length === 0) {
      onClose()
      showAlert({ icon: 'success', title: 'Done!', text: `${form.images.length} image(s) added.`, timer: 1800, showConfirmButton: false })
    } else {
      showError(failures.join('\n'))
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="mb-3">
        <label className="form-label font-semibold">Upload Images</label>
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          className="form-control"
          onChange={(event) => setForm({ ...form, images: Array.from(event.target.files ?? []) })}
        />
        <small className="text-[#6c757d]">You can select multiple images.</small>
        {errors.images && <div className="form-error whitespace-pre-line">{errors.images}</div>}
      </div>

      <div className="mb-3 rounded-md border-l-4 border-[#ffae00] bg-[#fff4d6] px-3 py-2 text-sm text-[#7a5200]">
        <strong>Recommended Image Shape:</strong> Wide (Landscape) images look best in the gallery.
      </div>

      <div className="mb-3">
        <label className="form-label font-semibold">Service</label>
        <select
          className="form-select"
          value={form.spa_service_id ?? ''}
          onChange={(event) => setForm({ ...form, spa_service_id: event.target.value ? Number(event.target.value) : null })}
        >
          <option value="">Choose a service</option>
          {services?.map((service) => (
            <option key={service.spa_service_id} value={service.spa_service_id}>
              {service.name}
            </option>
          ))}
        </select>
        {errors.spa_service_id && <div className="form-error">{errors.spa_service_id}</div>}
      </div>

      <div className="-mx-4 -mb-4 flex justify-end gap-2 border-t border-[#dee2e6] p-3">
        <button type="button" className="btn btn-secondary" onClick={onClose} disabled={progress !== null}>
          Close
        </button>
        <button type="submit" className="btn btn-success" disabled={progress !== null}>
          {progress !== null ? `Uploading ${progress} / ${form.images.length}...` : 'Add'}
        </button>
      </div>
    </form>
  )
}
