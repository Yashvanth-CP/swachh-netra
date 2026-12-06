import { useState } from 'react'
import { Leaf, Menu, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, Outlet } from 'react-router-dom'
import DemoFooterRibbon from '../components/DemoFooterRibbon'
import LanguageToggle from '../components/LanguageToggle'
import { getRoleHomePath, useAuth } from '../context/AuthContext'

function PublicLayout() {
  const { t } = useTranslation()
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  const navLinkClass = ({ isActive }) =>
    `rounded-md px-3 py-2 text-sm font-medium transition duration-150 ${
      isActive
        ? 'bg-[#F0FDF4] text-[#15803D]'
        : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B]'
    }`

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#1E293B]">
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#15803D] text-white">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-base font-bold leading-tight text-[#1E293B]">
                {t('brand', 'Swachh Netra')}
              </span>
              <span className="hidden text-[11px] text-[#64748B] sm:block">
                {t('brandSubtitle', 'Citizen Waste Collection & Grievance Monitoring')}
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-2 md:flex">
            <NavLink to="/" end className={navLinkClass}>
              {t('nav.home', 'Home')}
            </NavLink>
            <NavLink to="/transparency" className={navLinkClass}>
              {t('nav.transparency', 'Transparency')}
            </NavLink>
            <LanguageToggle />
            {user ? (
              <>
                <Link
                  to={getRoleHomePath(user.role)}
                  className="rounded-md bg-[#15803D] px-3.5 py-2 text-sm font-semibold text-white transition duration-150 hover:bg-[#166534]"
                >
                  {t('nav.goToPortal', 'Open Portal')}
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm font-medium text-[#1E293B] transition duration-150 hover:bg-[#F8FAFC]"
                >
                  {t('nav.logout', 'Logout')}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-md border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm font-medium text-[#1E293B] transition duration-150 hover:bg-[#F8FAFC]"
                >
                  {t('nav.login', 'Login')}
                </Link>
                <Link
                  to="/register"
                  className="rounded-md bg-[#15803D] px-3.5 py-2 text-sm font-semibold text-white transition duration-150 hover:bg-[#166534]"
                >
                  {t('nav.register', 'Register')}
                </Link>
              </>
            )}
          </nav>

          <div className="flex items-center gap-2 md:hidden">
            <LanguageToggle />
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="rounded-md border border-[#E2E8F0] bg-white p-2 text-[#1E293B]"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="border-t border-[#E2E8F0] bg-white px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1.5">
              <NavLink
                to="/"
                end
                className={navLinkClass}
                onClick={() => setMenuOpen(false)}
              >
                {t('nav.home', 'Home')}
              </NavLink>
              <NavLink
                to="/transparency"
                className={navLinkClass}
                onClick={() => setMenuOpen(false)}
              >
                {t('nav.transparency', 'Transparency')}
              </NavLink>
              {user ? (
                <>
                  <Link
                    to={getRoleHomePath(user.role)}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-md bg-[#15803D] px-3 py-2 text-center text-sm font-semibold text-white"
                  >
                    {t('nav.goToPortal', 'Open Portal')}
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false)
                      logout()
                    }}
                    className="rounded-md border border-[#E2E8F0] px-3 py-2 text-sm font-medium text-[#1E293B]"
                  >
                    {t('nav.logout', 'Logout')}
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-md border border-[#E2E8F0] px-3 py-2 text-center text-sm font-medium text-[#1E293B]"
                  >
                    {t('nav.login', 'Login')}
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-md bg-[#15803D] px-3 py-2 text-center text-sm font-semibold text-white"
                  >
                    {t('nav.register', 'Register')}
                  </Link>
                </>
              )}
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-center text-xs text-[#64748B] sm:flex-row sm:px-6 sm:text-left">
          <div>
            <p className="font-semibold text-[#1E293B]">
              {t('brand', 'Swachh Netra')}
            </p>
            <p className="mt-0.5">
              {t('brandSubtitle', 'Citizen Waste Collection & Grievance Monitoring')}
            </p>
          </div>
          <DemoFooterRibbon />
        </div>
      </footer>
    </div>
  )
}

export default PublicLayout
