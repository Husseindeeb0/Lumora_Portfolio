import { Component, type ReactNode } from 'react'
import { TriangleAlert } from 'lucide-react'

interface ErrorBoundaryProps {
  children: ReactNode
  /** When this changes (the page's address), the message goes away and the new page is tried. */
  resetKey?: string
}

/**
 * Shows a message instead of a white screen when a page crashes while rendering or its file cannot be
 * downloaded. Failed API requests do not come here: each component shows its own. React has no hook for
 * this, so it is the project's only class component.
 */
export default class ErrorBoundary extends Component<ErrorBoundaryProps, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidUpdate(previous: ErrorBoundaryProps) {
    if (this.state.failed && previous.resetKey !== this.props.resetKey) {
      this.setState({ failed: false })
    }
  }

  render() {
    if (!this.state.failed) {
      return this.props.children
    }

    return (
      <div role="alert" className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4 text-center">
        <TriangleAlert size={48} className="text-gold" />
        <h2 className="text-2xl font-bold text-ink">Something went wrong</h2>
        <p className="text-mellis-gray">This page could not be shown. Please reload it and try again.</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-2 cursor-pointer rounded-full bg-gold px-8 py-3 font-semibold text-white transition-colors duration-300 hover:bg-mellis-black"
        >
          Reload the page
        </button>
      </div>
    )
  }
}
