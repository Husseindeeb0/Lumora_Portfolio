import { useState, type FormEvent } from 'react'
import Modal from '../../Shared/Modal'
import { showError, showSuccess } from '../../Shared/AlertDialog'
import ImageFileInput from '../Shared/ImageFileInput'
import { useUpdateHomeContentMutation } from '../../../clients/homeContentApi'
import { getErrorMessage } from '../../../store'
import type { HomeContent } from '../../../types/homeContentTypes'
import { homeContentValidator } from '../../../validators/homeContentValidator'

interface AboutFormModalProps {
  open: boolean
  homeContent: HomeContent
  onClose: () => void
}

/** The About text and image of the homepage (both fields of PATCH /home-content). */
export default function AboutFormModal({ open, homeContent, onClose }: AboutFormModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Edit About" size="lg">
      <AboutForm homeContent={homeContent} onClose={onClose} />
    </Modal>
  )
}

/** Mounted each time the window opens, so it starts from the current text. */
function AboutForm({ homeContent, onClose }: Omit<AboutFormModalProps, 'open'>) {
  const [text, setText] = useState(homeContent.about_text ?? '')
  const [image, setImage] = useState<File | null>(null)
  const [errors, setErrors] = useState<{ text?: string; image?: string }>({})
  const [updateHomeContent, { isLoading }] = useUpdateHomeContentMutation()

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const formErrors = { text: homeContentValidator.aboutText(text), image: homeContentValidator.aboutImage(image) }
    setErrors(formErrors)
    if (formErrors.text || formErrors.image) {
      return
    }

    const aboutText = text.trim() === '' ? null : text
    try {
      // PATCH: only what changed is sent.
      await updateHomeContent({
        about_text: aboutText !== homeContent.about_text ? aboutText : undefined,
        about_image: image ?? undefined,
      }).unwrap()
      showSuccess('About updated')
      onClose()
    } catch (error) {
      showError(getErrorMessage(error))
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label className="form-label font-semibold">About Text</label>
      <textarea className="form-control" rows={8} value={text} onChange={(event) => setText(event.target.value)} />
      {errors.text && <div className="form-error">{errors.text}</div>}

      {homeContent.about_image_url && (
        <div className="mt-3">
          <div className="form-label">Current Image</div>
          <img loading="lazy" src={homeContent.about_image_url} alt="" className="max-h-37.5 rounded-[10px] object-cover" />
        </div>
      )}
      <div className="mt-3">
        <label className="form-label font-semibold">Replace Image</label>
        <ImageFileInput onChange={setImage} />
        <small className="text-[#6c757d]">Recommended size: 1200 × 800 px. Leave empty to keep current image.</small>
        {errors.image && <div className="form-error">{errors.image}</div>}
      </div>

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
