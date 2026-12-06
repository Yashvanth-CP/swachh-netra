import { ClipboardCheck, Leaf, LogOut, User } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, Outlet } from 'react-router-dom'
import DemoFooterRibbon from '../components/DemoFooterRibbon'
import NotificationBell from '../components/NotificationBell'
import { useAuth } from '../context/AuthContext'

function CrewLayout() {
  const { t } = useTranslation()
  const { user, logout } = useAuth()

  const navClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition duration-150 ${
      isActive
        ? 'bg-[#F0FDF4] text-[#15803D]'
        : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B]'
    }`

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#1E293B]">
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <Link to="/crew" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#15803D] text-white">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-bold text-[#1E293B]">
                Swachh Netra
              </span>
              <span className="block text-[11px] text-[#64748B]">
                Field Crew • {user?.name}
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <NavLink to="/crew" end className={navClass}>
              <ClipboardCheck className="h-4 w-4" />
              <span className="hidden sm:inline">{t('nav.myTasks', 'My Tasks')}</span>
            </NavLink>
            <NavLink to="/crew/profile" className={navClass}>
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">{t('nav.profile', 'Profile')}</span>
            </NavLink>
            <NotificationBell />
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#1E293B] transition duration-150 hover:bg-[#F8FAFC]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('nav.logout', 'Logout')}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-[#64748B] sm:flex-row sm:px-6">
          <span>Swachh Netra • Field Crew Portal</span>
          <DemoFooterRibbon />
        </div>
      </footer>
    </div>
  )
}

export default CrewLayout
