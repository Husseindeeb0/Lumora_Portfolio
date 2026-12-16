import { Suspense, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'
import { useGetMeQuery } from '../../../clients/authApi'
import ErrorBoundary from '../../Shared/ErrorBoundary'
import PageLoader from '../../Shared/PageLoader'
import Navbar from './Navbar'
import Sidebar from './Sidebar'

const LARGE_SCREEN = '(min-width: 992px)'

/**
 * Every dashboard page except Login: checks the session (GET /auth/me), then draws the sidebar,
 * the navbar and the page. A 401 sends the visitor to the login page.
 */
export default function DashboardLayout() {
  const { pathname } = useLocation()
  const { data: admin, isLoading, isError } = useGetMeQuery()
  // Open on large screens, closed on phones (where it covers the page).
  const [sidebarOpen, setSidebarOpen] = useState(() => window.matchMedia(LARGE_SCREEN).matches)

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <LoaderCircle className="animate-spin text-lumora-pink" size={48} />
      </div>
    )
  }

  if (isError || !admin) {
    return <Navigate to="/dashboard/login" replace />
  }

  const closeOnPhone = () => {
    if (!window.matchMedia(LARGE_SCREEN).matches) {
      setSidebarOpen(false)
    }
  }

  return (
    <div className="dashboard-body min-h-screen">
      <Sidebar open={sidebarOpen} onNavigate={closeOnPhone} />
      {sidebarOpen && (
        <div className="fixed inset-0 z-997 bg-black/30 lg:hidden" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
      )}
      <Navbar admin={admin} sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen((open) => !open)} />
      <main className={`min-h-screen px-4 pt-22.5 pb-8 transition-all duration-500 ${sidebarOpen ? 'lg:ml-57.5' : 'ml-0'}`}>
        <ErrorBoundary resetKey={pathname}>
          <Suspense fallback={<PageLoader className="text-lumora-pink" />}>
            <Outlet context={admin} />
          </Suspense>
        </ErrorBoundary>
      </main>
    </div>
  )
}
