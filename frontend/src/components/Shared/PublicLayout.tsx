import { Suspense, useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import ErrorBoundary from './ErrorBoundary'
import Footer from './Footer'
import HeaderTopBar from './HeaderTopBar'
import MainMenu from './MainMenu'
import MobileNav from './MobileNav'
import PageLoader from './PageLoader'

/**
 * The frame of every public page: top bar, menu, the page, footer. The top bar and the menu are direct
 * children of this tall block so the menu can stick to the top while scrolling ("overflow-x: clip" hides
 * sideways overflow without breaking that, unlike "hidden").
 */
export default function PublicLayout() {
  const { pathname } = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const closeMobileMenu = useCallback(() => setMobileMenuOpen(false), [])

  // A new page starts at the top, like a normal page load.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="site min-h-screen overflow-x-clip bg-white font-poppins leading-normal text-[#757575]">
      <HeaderTopBar />
      <MainMenu onOpenMobileMenu={() => setMobileMenuOpen(true)} />
      <MobileNav open={mobileMenuOpen} onClose={closeMobileMenu} />
      <main>
        <ErrorBoundary resetKey={pathname}>
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  )
}
