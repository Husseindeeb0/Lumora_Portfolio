import type { PaginatedResponse } from '../../types/sharedTypes'

interface PaginationProps {
  meta: PaginatedResponse<unknown>['meta']
  onPageChange: (page: number) => void
}

/** The page numbers to show: the first, the last and two around the current one, with gaps as null. */
function pageNumbers(current: number, last: number): (number | null)[] {
  const pages: (number | null)[] = []

  for (let page = 1; page <= last; page++) {
    if (page === 1 || page === last || Math.abs(page - current) <= 1) {
      pages.push(page)
    } else if (pages[pages.length - 1] !== null) {
      pages.push(null)
    }
  }

  return pages
}

/**
 * "Showing 1 to 10 of 25 entries" with Previous / page numbers / Next, like the DataTables footer of the
 * live dashboard. The pages come from Laravel's paginator (meta), so only one page is loaded at a time.
 */
export default function Pagination({ meta, onPageChange }: PaginationProps) {
  const { current_page: current, last_page: last, total, from, to } = meta

  const buttonClass = (active: boolean, disabled: boolean) =>
    `min-w-[2.2em] cursor-pointer rounded-[2px] border px-[0.9em] py-[0.4em] text-sm transition ${
      active
        ? 'border-[#de96c0] bg-[#fce4ec] text-[#b83b6a]'
        : 'border-transparent text-[#333] hover:border-[#de96c0] hover:bg-[#fff2f6]'
    } ${disabled ? 'cursor-default! text-[#999]! hover:border-transparent! hover:bg-transparent!' : ''}`

  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-[#333]">
      <div>{total === 0 ? 'Showing 0 to 0 of 0 entries' : `Showing ${from} to ${to} of ${total} entries`}</div>
      {last > 1 && (
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            className={buttonClass(false, current === 1)}
            disabled={current === 1}
            onClick={() => onPageChange(current - 1)}
          >
            Previous
          </button>
          {pageNumbers(current, last).map((page, index) =>
            page === null ? (
              <span key={`gap-${index}`} className="px-2">
                …
              </span>
            ) : (
              <button
                key={page}
                type="button"
                className={buttonClass(page === current, false)}
                onClick={() => page !== current && onPageChange(page)}
              >
                {page}
              </button>
            ),
          )}
          <button
            type="button"
            className={buttonClass(false, current === last)}
            disabled={current === last}
            onClick={() => onPageChange(current + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}
