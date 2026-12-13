import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import 'flag-icons/css/flag-icons.min.css'
import { COUNTRIES, type Country } from './countries'

interface CountryCodeSelectProps {
  /** The chosen country's iso code ("lb"), or '' for none yet. */
  value: string
  onChange: (country: Country) => void
  invalid?: boolean
}

/**
 * The country picker of the contact form (the live site uses bootstrap-select with live search): a button
 * with the chosen flag, and a list with a search box. Several countries share +1, so the choice is kept by
 * country, not by dial code.
 */
export default function CountryCodeSelect({ value, onChange, invalid = false }: CountryCodeSelectProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const boxRef = useRef<HTMLDivElement>(null)
  const selected = COUNTRIES.find((country) => country.iso === value)

  // A click anywhere else or Escape closes the list.
  useEffect(() => {
    if (!open) {
      return
    }
    const onMouseDown = (event: MouseEvent) => {
      if (!boxRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onMouseDown)
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('mousedown', onMouseDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const term = search.trim().toLowerCase()
  const matches = term === '' ? COUNTRIES : COUNTRIES.filter((country) => `${country.name} ${country.code}`.toLowerCase().includes(term))

  const choose = (country: Country) => {
    onChange(country)
    setOpen(false)
    setSearch('')
  }

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((isOpen) => !isOpen)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`flex w-full cursor-pointer items-center gap-2 border bg-white p-4 text-left text-base text-[#212529] outline-none focus:border-[#e2d0ac] focus:shadow-[0_0_0_0.25rem_rgba(197,160,89,0.25)] ${
          invalid ? 'border-[#dc3545]' : 'border-[#ced4da]'
        }`}
      >
        {selected ? (
          <>
            <span className={`fi fi-${selected.iso} shrink-0`} />
            <span className="truncate">
              {selected.name} ({selected.code})
            </span>
          </>
        ) : (
          <span className="text-[#6c757d]">Select Country</span>
        )}
        <ChevronDown size={16} className={`ml-auto shrink-0 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-x-0 top-full z-20 mt-0.5 border border-black/15 bg-white shadow-[0_6px_12px_rgba(0,0,0,0.175)]"
          >
            <div className="p-2">
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                autoFocus
                placeholder="Search"
                aria-label="Search countries"
                className="block w-full rounded-sm border border-[#ced4da] px-2.5 py-1 text-sm outline-none focus:border-gold"
              />
            </div>
            <ul role="listbox" className="max-h-60 overflow-y-auto pb-1">
              {matches.map((country) => (
                <li key={country.iso} role="option" aria-selected={country.iso === value}>
                  <button
                    type="button"
                    onClick={() => choose(country)}
                    className={`flex w-full cursor-pointer items-center gap-2 px-4 py-1.5 text-left text-sm transition-colors hover:bg-gold/10 hover:text-gold ${
                      country.iso === value ? 'bg-gold text-white hover:text-white' : 'text-[#212529]'
                    }`}
                  >
                    <span className={`fi fi-${country.iso} shrink-0`} /> {country.name} ({country.code})
                  </button>
                </li>
              ))}
              {matches.length === 0 && <li className="px-4 py-1.5 text-sm text-[#6c757d]">No results matched "{search}"</li>}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
