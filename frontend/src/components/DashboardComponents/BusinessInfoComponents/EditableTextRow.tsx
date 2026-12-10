import { useState } from 'react'
import { Check, Trash } from 'lucide-react'
import ReorderButtons from '../Shared/ReorderButtons'

interface EditableTextRowProps {
  label?: string
  value: string
  validate: (value: string) => string | undefined
  onSave: (value: string) => Promise<void>
  onDelete: () => void
  /** Up / down arrows, for lists that have an order. */
  reorder?: { ids: number[]; index: number; onReorder: (ids: number[]) => void; disabled: boolean }
}

/** One row of an "Edit" window: the value in an input, saved on its own, plus delete (and order arrows). */
export default function EditableTextRow({ label, value, validate, onSave, onDelete, reorder }: EditableTextRowProps) {
  const [text, setText] = useState(value)
  const [error, setError] = useState<string>()
  const [isSaving, setIsSaving] = useState(false)
  const changed = text.trim() !== value

  const save = async () => {
    const textError = validate(text)
    setError(textError)
    if (textError) {
      return
    }
    setIsSaving(true)
    try {
      await onSave(text.trim())
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="mb-3">
      {label && <label className="form-label mb-1 text-sm font-semibold text-[#8b3dd8]">{label}</label>}
      <div className="flex items-center gap-2">
        {reorder && <ReorderButtons {...reorder} />}
        <input
          className="form-control"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              void save()
            }
          }}
        />
        <button type="button" className="btn btn-success btn-sm h-9.5" onClick={save} disabled={!changed || isSaving} title="Save" aria-label="Save">
          <Check size={16} />
        </button>
        <button type="button" className="btn btn-danger btn-sm h-9.5" onClick={onDelete} title="Delete" aria-label="Delete">
          <Trash size={16} />
        </button>
      </div>
      {error && <div className="form-error">{error}</div>}
    </div>
  )
}
