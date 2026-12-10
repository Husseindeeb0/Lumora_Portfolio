import { Plus, SquarePen } from 'lucide-react'

interface CardActionsProps {
  onAdd: () => void
  onEdit?: () => void
  editLabel?: string
}

/** The "+ Add" and "Edit" buttons at the bottom of the Contact tab cards. */
export default function CardActions({ onAdd, onEdit, editLabel = 'Edit' }: CardActionsProps) {
  return (
    <div className="mt-4 flex justify-center gap-2.5">
      <button type="button" className="btn-gradient inline-flex items-center gap-1 px-3.5! py-1.5! text-[0.85rem]" onClick={onAdd}>
        <Plus size={14} /> Add
      </button>
      {onEdit && (
        <button type="button" className="card-edit-btn inline-flex items-center gap-1 px-3.5! py-1.5! text-[0.85rem]" onClick={onEdit}>
          <SquarePen size={14} /> {editLabel}
        </button>
      )}
    </div>
  )
}
