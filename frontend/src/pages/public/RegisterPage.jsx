import { useState } from 'react'
import { UserPlus } from 'lucide-react'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

function RegisterPage() {
  const { t } = useTranslation()
  const { register } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState({})

  const validate = () => {
    const next = {}
    if (!name.trim()) next.name = 'Full name is required'
    if (!email.trim()) next.email = 'Email address is required'
    if (!password || password.length < 6) {
      next.password = 'Password must be at least 6 characters'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        password,
      })
      toast.success('Account created! Please sign in.')
      navigate('/login', { replace: true })
    } catch {
      // Handled by API interceptor
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex max-w-md px-4 py-12 sm:py-16">
      <div className="w-full rounded-lg border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[#F0FDF4] text-[#15803D]">
            <UserPlus className="h-5 w-5" />
          </div>
          <h1 className="text-xl font-bold text-[#1E293B]">
            {t('auth.registerTitle', 'Create a Citizen Account')}
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            {t(
              'auth.registerSubtitle',
              'Register to report waste issues and track cleanups in your ward.'
            )}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="reg-name"
              className="block text-sm font-medium text-[#1E293B]"
            >
              {t('auth.name', 'Full Name')}
            </label>
            <input
              id="reg-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ananya Rao"
              className="mt-1.5 w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B]"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-[#B91C1C]">{errors.name}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="block text-sm font-medium text-[#1E293B]"
            >
              {t('auth.email', 'Email Address')}
            </label>
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="mt-1.5 w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B]"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-[#B91C1C]">{errors.email}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="reg-phone"
              className="block text-sm font-medium text-[#1E293B]"
            >
              {t('auth.phone', 'Phone Number (optional)')}
            </label>
            <input
              id="reg-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98450 00000"
              className="mt-1.5 w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B]"
            />
          </div>

          <div>
            <label
              htmlFor="reg-password"
              className="block text-sm font-medium text-[#1E293B]"
            >
              {t('auth.password', 'Password')}
            </label>
            <input
              id="reg-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="mt-1.5 w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B]"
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
              ? t('auth.creatingAccount', 'Creating account...')
              : t('auth.createAccount', 'Create Account')}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#64748B]">
          {t('auth.hasAccount', 'Already have an account?')}{' '}
          <Link
            to="/login"
            className="font-semibold text-[#2563EB] hover:underline"
          >
            {t('auth.loginLink', 'Sign in here')}
          </Link>
        </p>
      </div>
    </div>
  )
}

export default RegisterPage
