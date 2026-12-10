import { useState, type FormEvent } from 'react'
import Modal from '../../Shared/Modal'

interface TextFormModalProps {
  open: boolean
  title: string
  label?: string
  initialValue?: string
  placeholder?: string
  /** A textarea with this many rows instead of a one-line input. */
  rows?: number
  submitText?: string
  validate: (value: string) => string | undefined
  /** Saves the value; a thrown error keeps the window open. */
  onSubmit: (value: string) => Promise<void>
  onClose: () => void
}

/** A window with one text field and a full-width save button (benefits, descriptions, extra services...). */
export default function TextFormModal({ open, title, onClose, ...formProps }: TextFormModalProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} centered>
      <TextForm onClose={onClose} {...formProps} />
    </Modal>
  )
}

/** Mounted each time the window opens, so it starts from initialValue. */
function TextForm({
  label,
  initialValue = '',
  placeholder,
  rows,
  submitText = 'Save',
  validate,
  onSubmit,
  onClose,
}: Omit<TextFormModalProps, 'open' | 'title'>) {
  const [value, setValue] = useState(initialValue)
  const [error, setError] = useState<string>()
  const [isSaving, setIsSaving] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    const valueError = validate(value)
    setError(valueError)
    if (valueError) {
      return
    }

    setIsSaving(true)
    try {
      await onSubmit(value.trim())
      onClose()
    } catch {
      // onSubmit already showed the error.
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {label && <label className="form-label font-semibold">{label}</label>}
      {rows ? (
        <textarea
          className="form-control"
          rows={rows}
          placeholder={placeholder}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          autoFocus
        />
      ) : (
        <input
          className="form-control"
          placeholder={placeholder}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          autoFocus
        />
      )}
      {error && <div className="form-error">{error}</div>}
      <button type="submit" className="btn btn-primary mt-3 w-full" disabled={isSaving}>
        {isSaving ? 'Saving...' : submitText}
      </button>
    </form>
  )
}
