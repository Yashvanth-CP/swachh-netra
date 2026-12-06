import { useState } from 'react'
import { ClipboardList, Leaf, LogOut, Menu, PlusCircle, User, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, Outlet } from 'react-router-dom'
import DemoFooterRibbon from '../components/DemoFooterRibbon'
import LanguageToggle from '../components/LanguageToggle'
import NotificationBell from '../components/NotificationBell'
import { useAuth } from '../context/AuthContext'

function CitizenLayout() {
  const { t } = useTranslation()
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  const navClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition duration-150 ${
      isActive
        ? 'bg-[#F0FDF4] text-[#15803D]'
        : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B]'
    }`

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#1E293B]">
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <Link to="/citizen" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#15803D] text-white">
              <Leaf className="h-5 w-5" />
            </div>
            <div className="hidden sm:block">
              <span className="block text-sm font-bold text-[#1E293B]">
                {t('brand', 'Swachh Netra')}
              </span>
              <span className="block text-[11px] text-[#64748B]">
                {user?.name}
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <NavLink to="/citizen" end className={navClass}>
              <ClipboardList className="h-4 w-4" />
              {t('nav.myComplaints', 'My Complaints')}
            </NavLink>
            <NavLink to="/citizen/report" className={navClass}>
              <PlusCircle className="h-4 w-4" />
              {t('nav.reportIssue', 'Report Issue')}
            </NavLink>
            <NavLink to="/citizen/profile" className={navClass}>
              <User className="h-4 w-4" />
              {t('nav.profile', 'Profile & Settings')}
            </NavLink>
          </nav>

          <div className="flex items-center gap-2">
            <LanguageToggle />
            <NotificationBell />
            <button
              type="button"
              onClick={logout}
              className="hidden items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#1E293B] transition duration-150 hover:bg-[#F8FAFC] md:inline-flex"
            >
              <LogOut className="h-3.5 w-3.5" />
              {t('nav.logout', 'Logout')}
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle menu"
              className="rounded-md border border-[#E2E8F0] bg-white p-2 text-[#1E293B] md:hidden"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="border-t border-[#E2E8F0] bg-white px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              <NavLink
                to="/citizen"
                end
                className={navClass}
                onClick={() => setMenuOpen(false)}
              >
                <ClipboardList className="h-4 w-4" />
                {t('nav.myComplaints', 'My Complaints')}
              </NavLink>
              <NavLink
                to="/citizen/report"
                className={navClass}
                onClick={() => setMenuOpen(false)}
              >
                <PlusCircle className="h-4 w-4" />
                {t('nav.reportIssue', 'Report Issue')}
              </NavLink>
              <NavLink
                to="/citizen/profile"
                className={navClass}
                onClick={() => setMenuOpen(false)}
              >
                <User className="h-4 w-4" />
                {t('nav.profile', 'Profile & Settings')}
              </NavLink>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false)
                  logout()
                }}
                className="mt-1 inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] px-3 py-2 text-sm font-medium text-[#1E293B]"
              >
                <LogOut className="h-4 w-4" />
                {t('nav.logout', 'Logout')}
              </button>
            </div>
          </nav>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-[#64748B] sm:flex-row sm:px-6">
          <span>
            {t('brand', 'Swachh Netra')} • Citizen Portal
          </span>
          <DemoFooterRibbon />
        </div>
      </footer>
    </div>
  )
}

export default CitizenLayout
