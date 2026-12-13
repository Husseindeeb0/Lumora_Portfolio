import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { motion } from 'motion/react'

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: ReactNode
  /** sm = 500px (default), lg = 800px. */
  size?: 'sm' | 'lg'
  /** Centered vertically (default: near the top, like Bootstrap). Auto margins, so a tall window is never cut at the top. */
  centered?: boolean
  headerStyle?: CSSProperties
  titleStyle?: CSSProperties
  contentClassName?: string
  /** Hide the default header (for modals that draw their own). */
  hideHeader?: boolean
  footer?: ReactNode
  children: ReactNode
}

/** The open modals, the last one on top. */
const openModals: symbol[] = []

/**
 * A dialog with a dark backdrop, closed by the X, the Escape key or a click outside.
 * Looks like the Bootstrap modals of the live dashboard.
 * Rendered into <body> through a portal: a parent with a transform (like the cards that lift on hover) or
 * overflow: hidden would otherwise trap the fixed backdrop inside that parent.
 * In <body> it no longer inherits the page's font, so it sets the dashboard's; the public site passes its own
 * through contentClassName.
 */
export default function Modal({
  open,
  onClose,
  title,
  size = 'sm',
  centered = false,
  headerStyle,
  titleStyle,
  contentClassName = '',
  hideHeader = false,
  footer,
  children,
}: ModalProps) {
  // Kept in a ref so a new onClose function (a new arrow on every render) does not re-run the effect.
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    if (!open) {
      return
    }

    // Modals can open on top of each other: Escape closes only the top one.
    const token = Symbol('modal')
    openModals.push(token)
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && openModals[openModals.length - 1] === token) {
        onCloseRef.current()
      }
    }
    document.addEventListener('keydown', closeOnEscape)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      openModals.splice(openModals.indexOf(token), 1)
      if (openModals.length === 0) {
        document.body.style.overflow = ''
      }
    }
  }, [open])

  if (!open) {
    return null
  }

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15, ease: 'linear' }}
      className="font-dashboard fixed inset-0 z-1060 flex items-start justify-center overflow-y-auto bg-black/50 px-2 py-7"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <motion.div initial={{ opacity: 0, y: -50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: 'easeOut' }} className={`w-full ${centered ? 'my-auto' : ''} ${size === 'lg' ? 'max-w-200' : 'max-w-125'}`} role="dialog" aria-modal="true">
        <div className={`flex flex-col rounded-[0.3rem] border border-black/20 bg-white bg-clip-padding ${contentClassName}`}>
          {!hideHeader && (
            <div className="flex items-center justify-between rounded-t-[0.3rem] border-b border-[#dee2e6] p-4" style={headerStyle}>
              <h5 className="text-xl leading-[1.2] font-medium" style={titleStyle}>
                {title}
              </h5>
              <button type="button" onClick={onClose} className="cursor-pointer p-1 text-black/50 hover:text-black" aria-label="Close">
                <X size={18} />
              </button>
            </div>
          )}
          <div className="relative flex-auto p-4">{children}</div>
          {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#dee2e6] p-3">{footer}</div>}
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  )
}
