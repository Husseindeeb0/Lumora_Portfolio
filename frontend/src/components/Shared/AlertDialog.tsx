import { useEffect, useSyncExternalStore, type ReactNode } from 'react'
import { motion } from 'motion/react'

type AlertIcon = 'success' | 'error' | 'warning' | 'info' | 'question'

export interface AlertOptions {
  icon?: AlertIcon
  title?: string
  text?: ReactNode
  confirmButtonText?: string
  cancelButtonText?: string
  showCancelButton?: boolean
  showConfirmButton?: boolean
  confirmButtonColor?: string
  cancelButtonColor?: string
  /** Closes by itself after this many milliseconds. */
  timer?: number
  background?: string
  color?: string
  backdrop?: string
}

export interface AlertResult {
  isConfirmed: boolean
}

interface OpenAlert extends AlertOptions {
  resolve: (result: AlertResult) => void
}

/*
 * A small alert/confirm dialog that looks like SweetAlert2, which the live dashboard uses everywhere.
 * showAlert() can be called from any component or event handler and returns a promise, like Swal.fire().
 * <AlertHost /> (rendered once in App) draws the open alert.
 */
let current: OpenAlert | null = null
const listeners = new Set<() => void>()

function emit(): void {
  listeners.forEach((listener) => listener())
}

function close(isConfirmed: boolean): void {
  if (!current) {
    return
  }

  const { resolve } = current
  current = null
  emit()
  resolve({ isConfirmed })
}

export function showAlert(options: AlertOptions): Promise<AlertResult> {
  // A new alert replaces the open one (like SweetAlert2).
  close(false)

  return new Promise((resolve) => {
    current = { ...options, resolve }
    emit()
  })
}

/** The usual "Are you sure?" question before deleting something. */
export async function confirmDelete(text: string, confirmButtonText = 'Yes, delete it'): Promise<boolean> {
  const result = await showAlert({
    icon: 'warning',
    title: 'Are you sure?',
    text,
    showCancelButton: true,
    confirmButtonColor: 'rgba(235, 130, 130, 1)',
    cancelButtonColor: '#3085d6',
    confirmButtonText,
  })

  return result.isConfirmed
}

/** A short success message that closes by itself. */
export function showSuccess(title: string): void {
  void showAlert({ icon: 'success', title, timer: 1500, showConfirmButton: false })
}

/** A failed request (pass getErrorMessage(error) as the text). */
export function showError(text: string): void {
  void showAlert({ icon: 'error', title: 'Error', text, confirmButtonColor: '#de96c0' })
}

const ICON_COLORS: Record<AlertIcon, string> = {
  success: '#a5dc86',
  error: '#f27474',
  warning: '#f8bb86',
  info: '#3fc3ee',
  question: '#87adbd',
}

const ICON_SYMBOLS: Record<AlertIcon, string> = {
  success: '✓',
  error: '✕',
  warning: '!',
  info: 'i',
  question: '?',
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)

  return () => listeners.delete(listener)
}

export function AlertHost() {
  const alert = useSyncExternalStore(subscribe, () => current)

  useEffect(() => {
    if (!alert?.timer) {
      return
    }

    const timeout = window.setTimeout(() => close(true), alert.timer)

    return () => window.clearTimeout(timeout)
  }, [alert])

  if (!alert) {
    return null
  }

  const icon = alert.icon
  const showConfirm = alert.showConfirmButton ?? true

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15, ease: 'linear' }}
      className="fixed inset-0 z-2000 flex items-center justify-center p-2"
      style={{ background: alert.backdrop ?? 'rgba(0,0,0,0.4)' }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          close(false)
        }
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: -50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: 'easeOut' }}
        className="grid w-[32em] max-w-full justify-items-center rounded-[5px] px-4 pt-0 pb-[1.25em] text-center"
        style={{ background: alert.background ?? '#fff', color: alert.color ?? '#545454', fontFamily: 'inherit' }}
        role="alertdialog"
        aria-modal="true"
      >
        {icon && (
          <div
            className="mt-[2.5em] mb-0 flex size-[5em] items-center justify-center rounded-full border-[0.25em] text-[3.75em] leading-none font-light"
            style={{ borderColor: ICON_COLORS[icon], color: ICON_COLORS[icon], fontSize: '3.2em', width: '1.6em', height: '1.6em' }}
          >
            {ICON_SYMBOLS[icon]}
          </div>
        )}
        {alert.title && (
          <h2 className="max-w-full px-[1em] pt-[0.8em] text-[1.875em] font-semibold wrap-break-word" style={{ color: alert.color ?? '#545454' }}>
            {alert.title}
          </h2>
        )}
        {alert.text && <div className="mx-[1.6em] mt-[1em] mb-[0.3em] text-[1.125em] wrap-break-word">{alert.text}</div>}
        {(showConfirm || alert.showCancelButton) && (
          <div className="mt-[1.25em] flex flex-wrap items-center justify-center gap-2">
            {showConfirm && (
              <button
                type="button"
                autoFocus
                onClick={() => close(true)}
                className="cursor-pointer rounded-[0.25em] px-[1.1em] py-[0.625em] text-[1em] text-white shadow-none hover:brightness-90"
                style={{ background: alert.confirmButtonColor ?? '#7066e0' }}
              >
                {alert.confirmButtonText ?? 'OK'}
              </button>
            )}
            {alert.showCancelButton && (
              <button
                type="button"
                onClick={() => close(false)}
                className="cursor-pointer rounded-[0.25em] px-[1.1em] py-[0.625em] text-[1em] text-white hover:brightness-90"
                style={{ background: alert.cancelButtonColor ?? '#6e7881' }}
              >
                {alert.cancelButtonText ?? 'Cancel'}
              </button>
            )}
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}
