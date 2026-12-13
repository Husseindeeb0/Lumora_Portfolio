import { NavLink } from 'react-router-dom'
import { Box, ChartBar, Gauge, Image, Keyboard, LayoutGrid, Table, User, type LucideIcon } from 'lucide-react'
import { useGetInquiriesQuery } from '../../../clients/inquiryApi'

interface SidebarLink {
  to: string
  label: string
  icon: LucideIcon
  /** Shows the unread inquiries count next to the label. */
  showUnread?: boolean
}

/** The same links, names and order as the live dashboard's sidebar. */
const LINKS: SidebarLink[] = [
  { to: '/dashboard', label: 'Dashboard', icon: Gauge },
  { to: '/dashboard/page-banners', label: 'Page Banners', icon: Image },
  { to: '/dashboard/info', label: 'Info', icon: LayoutGrid },
  { to: '/dashboard/collection', label: 'Lumora Collection', icon: Box },
  { to: '/dashboard/services', label: 'Services', icon: LayoutGrid },
  { to: '/dashboard/gallery', label: 'Gallery', icon: Keyboard },
  { to: '/dashboard/team', label: 'Team', icon: Table },
  { to: '/dashboard/inquiries', label: 'Contacts', icon: ChartBar, showUnread: true },
  { to: '/dashboard/admins', label: 'Admins', icon: User },
]

interface SidebarProps {
  open: boolean
  onNavigate: () => void
}

export default function Sidebar({ open, onNavigate }: SidebarProps) {
  // Only the count is needed: meta.total of the unread list.
  const { data: unread } = useGetInquiriesQuery({ is_read: false })
  const unreadCount = unread?.meta.total ?? 0

  return (
    <aside
      className={`fixed top-0 bottom-0 left-0 z-999 w-57.5 overflow-y-auto border-r border-[rgba(176,140,255,0.15)] bg-lumora-light pb-4 shadow-[4px_0_12px_rgba(176,140,255,0.08)] transition-all duration-500 ${
        open ? 'ml-0' : '-ml-57.5'
      }`}
    >
      <nav>
        <NavLink to="/dashboard" onClick={onNavigate} className="mx-6 mt-2 mb-3 flex justify-center pb-[35px]">
          <img src="/images/lumora-logo-black.png" alt="Lumora" className="h-25 w-32.5 object-contain" />
        </NavLink>
        <div className="w-full">
          {LINKS.map(({ to, label, icon: Icon, showUnread }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/dashboard'}
              onClick={onNavigate}
              className={({ isActive }) =>
                `mb-5 ml-7.5 flex items-center gap-3 font-medium transition-colors duration-300 hover:text-lumora-pink ${
                  isActive ? 'text-lumora-pink' : 'text-lumora-dark'
                }`
              }
            >
              <Icon size={18} />
              <span>{label}</span>
              {showUnread && unreadCount > 0 && (
                <span className="ml-1 rounded-full bg-[#dc3545] px-2 py-0.5 text-xs font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </aside>
  )
}
