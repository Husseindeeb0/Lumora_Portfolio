import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, Menu } from 'lucide-react'
import { useLogoutMutation } from '../../../clients/authApi'
import { api, store } from '../../../store'
import type { CurrentAdmin } from '../../../types/authTypes'
import ProfileModal from './ProfileModal'
import { AnimatePresence, motion } from 'motion/react'

interface NavbarProps {
  admin: CurrentAdmin
  sidebarOpen: boolean
  onToggleSidebar: () => void
}

export default function Navbar({ admin, sidebarOpen, onToggleSidebar }: NavbarProps) {
  const navigate = useNavigate()
  const [logout] = useLogoutMutation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  // Close the dropdown on a click anywhere else.
  useEffect(() => {
    if (!menuOpen) {
      return
    }

    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', closeOnOutsideClick)

    return () => document.removeEventListener('mousedown', closeOnOutsideClick)
  }, [menuOpen])

  const handleLogout = async () => {
    setMenuOpen(false)
    await logout().unwrap().catch(() => undefined)
    // Forget every cached answer of the logged-out admin.
    store.dispatch(api.util.resetApiState())
    navigate('/dashboard/login', { replace: true })
  }

  return (
    <>
      <nav
        className={`fixed top-0 right-0 z-998 flex h-17.5 items-center justify-between border-b border-lumora-pink-soft bg-white px-4 shadow-[0_2px_6px_rgba(176,140,255,0.1)] transition-all duration-500 ${
          sidebarOpen ? 'lg:left-57.5' : 'left-0'
        } left-0`}
      >
        <button
          type="button"
          onClick={onToggleSidebar}
          className="flex size-10 cursor-pointer items-center justify-center rounded-full text-lumora-pink transition hover:bg-[#fdf0f7]"
          aria-label="Toggle sidebar"
        >
          <Menu size={22} />
        </button>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex cursor-pointer items-center gap-2 font-semibold text-lumora-pink"
          >
            <img loading="lazy" src="/images/default-avatar.jpg" alt="" className="size-10 rounded-full object-cover" />
            <span className="hidden sm:inline">{admin.name}</span>
            <ChevronDown size={16} className={`transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
          </button>
          <AnimatePresence>
            {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 mt-3 w-44 overflow-hidden rounded-b-lg border border-lumora-pink-soft bg-white py-1 shadow-[0_6px_18px_rgba(176,140,255,0.15)]">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false)
                  setProfileOpen(true)
                }}
                className="block w-full cursor-pointer px-4 py-2 text-left text-lumora-dark hover:bg-lumora-light hover:text-lumora-pink"
              >
                My Profile
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="block w-full cursor-pointer px-4 py-2 text-left text-lumora-dark hover:bg-lumora-light hover:text-lumora-pink"
              >
                Logout
              </button>
            </motion.div>
            )}
          </AnimatePresence>
        </div>
      </nav>

      <ProfileModal open={profileOpen} admin={admin} onClose={() => setProfileOpen(false)} />
    </>
  )
}
