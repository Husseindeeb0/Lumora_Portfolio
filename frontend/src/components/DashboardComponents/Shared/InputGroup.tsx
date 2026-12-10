import type { ReactNode } from 'react'

interface InputGroupProps {
  label: string
  error?: string
  /** The input, textarea or select (give it the form-control class). */
  children: ReactNode
}

/** A grey label box on the left of its input, with the error under it ("input-group" in the live dashboard). */
export default function InputGroup({ label, error, children }: InputGroupProps) {
  return (
    <div className="mb-3">
      <div className="input-group">
        <span className="input-group-text">{label}</span>
        {children}
      </div>
      {error && <div className="form-error">{error}</div>}
    </div>
  )
}
