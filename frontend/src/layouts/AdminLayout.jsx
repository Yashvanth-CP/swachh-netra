import { useState } from 'react'
import {
  ClipboardList,
  LayoutDashboard,
  Leaf,
  LogOut,
  Map,
  Menu,
  User,
  Users,
  X,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, Outlet } from 'react-router-dom'
import DemoFooterRibbon from '../components/DemoFooterRibbon'
import NotificationBell from '../components/NotificationBell'
import { useAuth } from '../context/AuthContext'

function AdminLayout() {
  const { t } = useTranslation()
  const { user, logout } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-medium transition duration-150 ${
      isActive
        ? 'bg-[#F0FDF4] text-[#15803D]'
        : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B]'
    }`

  const navItems = (
    <nav className="flex-1 space-y-1 p-3">
      <NavLink
        to="/admin"
        end
        className={linkClass}
        onClick={() => setSidebarOpen(false)}
      >
        <LayoutDashboard className="h-4 w-4" />
        {t('nav.dashboard', 'Dashboard')}
      </NavLink>
      <NavLink
        to="/admin/map"
        className={linkClass}
        onClick={() => setSidebarOpen(false)}
      >
        <Map className="h-4 w-4" />
        {t('nav.mapView', 'Map View')}
      </NavLink>
      <NavLink
        to="/admin/complaints"
        className={linkClass}
        onClick={() => setSidebarOpen(false)}
      >
        <ClipboardList className="h-4 w-4" />
        {t('nav.complaints', 'Complaints')}
      </NavLink>
      <NavLink
        to="/admin/crews"
        className={linkClass}
        onClick={() => setSidebarOpen(false)}
      >
        <Users className="h-4 w-4" />
        {t('nav.crews', 'Crew Management')}
      </NavLink>
      <NavLink
        to="/admin/profile"
        className={linkClass}
        onClick={() => setSidebarOpen(false)}
      >
        <User className="h-4 w-4" />
        {t('nav.profile', 'Profile & Settings')}
      </NavLink>
    </nav>
  )

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#1E293B]">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#E2E8F0] bg-white lg:flex">
        <div className="flex items-center gap-2.5 border-b border-[#E2E8F0] px-4 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#15803D] text-white">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <Link to="/admin" className="block text-sm font-bold text-[#1E293B]">
              Swachh Netra
            </Link>
            <span className="block text-[11px] text-[#64748B]">
              Municipal Admin
            </span>
          </div>
        </div>
        {navItems}
        <div className="border-t border-[#E2E8F0] p-3">
          <DemoFooterRibbon />
        </div>
      </aside>

      {/* Mobile sidebar drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#1E293B]/30"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-50 flex w-64 flex-col bg-white shadow-md">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3.5">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#15803D] text-white">
                  <Leaf className="h-4 w-4" />
                </div>
                <span className="text-sm font-bold text-[#1E293B]">
                  Swachh Netra
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
                className="rounded p-1 text-[#64748B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {navItems}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#E2E8F0] bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation sidebar"
              className="rounded-md border border-[#E2E8F0] p-2 text-[#1E293B] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <p className="text-sm font-semibold text-[#1E293B]">
                Municipal Command Portal
              </p>
              <p className="text-xs text-[#64748B]">{user?.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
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
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>

        <footer className="border-t border-[#E2E8F0] bg-white px-4 py-3 text-xs text-[#64748B] sm:px-6 lg:hidden">
          <DemoFooterRibbon />
        </footer>
      </div>
    </div>
  )
}

export default AdminLayout
