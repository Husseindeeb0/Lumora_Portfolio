import { ChevronDown, ChevronUp } from 'lucide-react'

interface ReorderButtonsProps {
  /** The IDs in their current order. */
  ids: number[]
  index: number
  /** Called with every ID in the new order (the body of PUT /<resource>/order). */
  onReorder: (ids: number[]) => void
  disabled?: boolean
}

/** Up / down arrows that move one row and send the whole new order. */
export default function ReorderButtons({ ids, index, onReorder, disabled = false }: ReorderButtonsProps) {
  const move = (offset: -1 | 1) => {
    const newIds = [...ids]
    const target = index + offset
    ;[newIds[index], newIds[target]] = [newIds[target], newIds[index]]
    onReorder(newIds)
  }

  const buttonClass =
    'flex size-6 cursor-pointer items-center justify-center rounded-md bg-white text-[#8b3dd8] shadow-[0_2px_6px_rgba(161,92,250,0.18)] transition hover:bg-[#f2dffe] disabled:cursor-default disabled:opacity-30 disabled:hover:bg-white'

  return (
    <div className="inline-flex flex-col gap-1">
      <button
        type="button"
        className={buttonClass}
        disabled={disabled || index === 0}
        onClick={() => move(-1)}
        aria-label="Move up"
        title="Move up"
      >
        <ChevronUp size={16} />
      </button>
      <button
        type="button"
        className={buttonClass}
        disabled={disabled || index === ids.length - 1}
        onClick={() => move(1)}
        aria-label="Move down"
        title="Move down"
      >
        <ChevronDown size={16} />
      </button>
    </div>
  )
}
