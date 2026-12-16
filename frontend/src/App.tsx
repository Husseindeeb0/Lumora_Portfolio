import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AlertHost } from './components/Shared/AlertDialog'
import ErrorBoundary from './components/Shared/ErrorBoundary'
import PageLoader from './components/Shared/PageLoader'
import PublicLayout from './components/Shared/PublicLayout'

// Every page is its own file, downloaded the first time someone opens it: visitors never download the
// dashboard, and only the contact page loads the flags. (Like lazy-loaded assemblies in Blazor.)
const Home = lazy(() => import('./pages/Home'))
const Collection = lazy(() => import('./pages/Collection'))
const Services = lazy(() => import('./pages/Services'))
const ServiceDetails = lazy(() => import('./pages/ServiceDetails'))
const Gallery = lazy(() => import('./pages/Gallery'))
const Contact = lazy(() => import('./pages/Contact'))

const DashboardLayout = lazy(() => import('./components/DashboardComponents/Shared/DashboardLayout'))
const Login = lazy(() => import('./pages/Dashboard/Login'))
const Testimonials = lazy(() => import('./pages/Dashboard/Testimonials'))
const PageBanners = lazy(() => import('./pages/Dashboard/PageBanners'))
const BusinessInfo = lazy(() => import('./pages/Dashboard/BusinessInfo'))
const DashboardCollection = lazy(() => import('./pages/Dashboard/Collection'))
const DashboardServices = lazy(() => import('./pages/Dashboard/Services'))
const DashboardGallery = lazy(() => import('./pages/Dashboard/Gallery'))
const Team = lazy(() => import('./pages/Dashboard/Team'))
const Inquiries = lazy(() => import('./pages/Dashboard/Inquiries'))
const Admins = lazy(() => import('./pages/Dashboard/Admins'))

function App() {
  return (
    <>
      {/* The layouts have their own ErrorBoundary and Suspense, so the menu stays while a page loads or fails;
          these two cover the rest. */}
      <ErrorBoundary>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* The public site: top bar, menu and footer around every page. */}
            <Route element={<PublicLayout />}>
              <Route index element={<Home />} />
              <Route path="collection" element={<Collection />} />
              <Route path="services" element={<Services />} />
              <Route path="services/:spaServiceId" element={<ServiceDetails />} />
              <Route path="gallery" element={<Gallery />} />
              <Route path="contact" element={<Contact />} />
            </Route>

            <Route path="/dashboard/login" element={<Login />} />
            <Route path="/dashboard" element={<DashboardLayout />}>
              {/* The dashboard home is the testimonials page, like on the live site. */}
              <Route index element={<Testimonials />} />
              <Route path="page-banners" element={<PageBanners />} />
              <Route path="info" element={<BusinessInfo />} />
              <Route path="collection" element={<DashboardCollection />} />
              <Route path="services" element={<DashboardServices />} />
              <Route path="gallery" element={<DashboardGallery />} />
              <Route path="team" element={<Team />} />
              <Route path="inquiries" element={<Inquiries />} />
              <Route path="admins" element={<Admins />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
      <AlertHost />
    </>
  )
}

export default App
