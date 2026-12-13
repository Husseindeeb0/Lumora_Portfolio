import { LoaderCircle } from 'lucide-react'

/** The spinner shown while a page's own file is downloading (the Suspense fallback of the lazy pages). */
export default function PageLoader({ className = 'text-gold' }: { className?: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center" role="status" aria-label="Loading">
      <LoaderCircle className={`animate-spin ${className}`} size={48} />
    </div>
  )
}
