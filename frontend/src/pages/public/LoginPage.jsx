import { useState } from 'react'
import { LogIn } from 'lucide-react'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { USE_MOCK } from '../../api/config'
import { getRoleHomePath, useAuth } from '../../context/AuthContext'

function LoginPage() {
  const { t } = useTranslation()
  const { login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState({})

  const validate = () => {
    const next = {}
    if (!email.trim()) next.email = 'Email is required'
    if (!password) next.password = 'Password is required'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    try {
      const me = await login({ email: email.trim(), password })
      toast.success(`Welcome back, ${me.name}`)
      navigate(getRoleHomePath(me.role), { replace: true })
    } catch {
      // Handled by API interceptor toast
    } finally {
      setSubmitting(false)
    }
  }

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail)
    setPassword('demo1234')
    setErrors({})
  }

  return (
    <div className="mx-auto flex max-w-md px-4 py-12 sm:py-16">
      <div className="w-full rounded-lg border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[#F0FDF4] text-[#15803D]">
            <LogIn className="h-5 w-5" />
          </div>
          <h1 className="text-xl font-bold text-[#1E293B]">
            {t('auth.loginTitle', 'Sign in to Swachh Netra')}
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            {t(
              'auth.loginSubtitle',
              'Access your Citizen, Municipal Admin, or Field Crew workspace.'
            )}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="login-email"
              className="block text-sm font-medium text-[#1E293B]"
            >
              {t('auth.email', 'Email Address')}
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="citizen@demo.com"
              className="mt-1.5 w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B] placeholder-[#94A3B8]"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-[#B91C1C]">{errors.email}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-[#1E293B]"
            >
              {t('auth.password', 'Password')}
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B] placeholder-[#94A3B8]"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-[#B91C1C]">{errors.password}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-[#15803D] px-4 py-2.5 text-sm font-semibold text-white transition duration-150 hover:bg-[#166534] disabled:opacity-60"
          >
            {submitting
              ? t('auth.signingIn', 'Signing in...')
              : t('auth.signIn', 'Sign In')}
          </button>
        </form>

        {USE_MOCK && (
          <div className="mt-6 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3">
            <p className="text-xs font-semibold text-[#1E293B]">
              {t('auth.demoAccounts', 'Demo Accounts (Password: demo1234)')}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillDemo('citizen@demo.com')}
                className="rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#15803D] hover:bg-[#F0FDF4]"
              >
                Citizen Demo
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin@demo.com')}
                className="rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#15803D] hover:bg-[#F0FDF4]"
              >
                Admin Demo
              </button>
              <button
                type="button"
                onClick={() => fillDemo('crew@demo.com')}
                className="rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#15803D] hover:bg-[#F0FDF4]"
              >
                Crew Demo
              </button>
            </div>
          </div>
        )}

        <p className="mt-6 text-center text-xs text-[#64748B]">
          {t('auth.noAccount', 'New resident?')}{' '}
          <Link
            to="/register"
            className="font-semibold text-[#2563EB] hover:underline"
          >
            {t('auth.registerLink', 'Create a citizen account')}
          </Link>
        </p>
      </div>
    </div>
  )
}

export default LoginPage
