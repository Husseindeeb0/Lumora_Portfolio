import { Navigate, Route, Routes } from 'react-router-dom'
import { AlertHost } from './components/Shared/AlertDialog'
import DashboardLayout from './components/DashboardComponents/Shared/DashboardLayout'
import Login from './pages/Dashboard/Login'
import Testimonials from './pages/Dashboard/Testimonials'
import PageBanners from './pages/Dashboard/PageBanners'
import BusinessInfo from './pages/Dashboard/BusinessInfo'
import Collection from './pages/Dashboard/Collection'
import Services from './pages/Dashboard/Services'
import Gallery from './pages/Dashboard/Gallery'
import Team from './pages/Dashboard/Team'
import Inquiries from './pages/Dashboard/Inquiries'
import Admins from './pages/Dashboard/Admins'

function App() {
  return (
    <>
      <Routes>
        <Route path="/dashboard/login" element={<Login />} />
        <Route path="/dashboard" element={<DashboardLayout />}>
          {/* The dashboard home is the testimonials page, like on the live site. */}
          <Route index element={<Testimonials />} />
          <Route path="page-banners" element={<PageBanners />} />
          <Route path="info" element={<BusinessInfo />} />
          <Route path="collection" element={<Collection />} />
          <Route path="services" element={<Services />} />
          <Route path="gallery" element={<Gallery />} />
          <Route path="team" element={<Team />} />
          <Route path="inquiries" element={<Inquiries />} />
          <Route path="admins" element={<Admins />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
        {/* The public site is not built yet. */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      <AlertHost />
    </>
  )
}

export default App
