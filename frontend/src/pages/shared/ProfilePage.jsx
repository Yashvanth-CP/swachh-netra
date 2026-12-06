import { useState } from 'react'
import { KeyRound, UserCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext'

function ProfilePage() {
  const { t } = useTranslation()
  const { user, updateProfile, changePassword } = useAuth()

  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [language, setLanguage] = useState(user?.language || 'en')
  const [emailNotifications, setEmailNotifications] = useState(
    Boolean(user?.email_notifications)
  )
  const [savingProfile, setSavingProfile] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    if (!name.trim()) {
      toast.error('Name cannot be empty')
      return
    }
    setSavingProfile(true)
    try {
      await updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        language,
        email_notifications: emailNotifications,
      })
      toast.success('Profile updated')
    } catch {
      // Handled by API interceptor
    } finally {
      setSavingProfile(false)
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (!currentPassword || newPassword.length < 6) {
      toast.error('Enter your current password and a new password (min 6 chars)')
      return
    }
    setSavingPassword(true)
    try {
      await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      })
      setCurrentPassword('')
      setNewPassword('')
      toast.success('Password updated successfully')
    } catch {
      // Handled by API interceptor
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E293B]">
          {t('profile.title', 'Profile & Settings')}
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          {t(
            'profile.subtitle',
            'Manage your contact details, language preference, and password.'
          )}
        </p>
      </div>

      {/* Account info form */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-lg border border-[#E2E8F0] bg-white p-6 shadow-sm"
      >
        <div className="mb-4 flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
          <UserCheck className="h-5 w-5 text-[#15803D]" />
          <h2 className="text-base font-semibold text-[#1E293B]">
            {t('profile.accountInfo', 'Account Details')}
          </h2>
          <span className="ml-auto rounded-full bg-[#F0FDF4] px-2.5 py-0.5 text-xs font-semibold capitalize text-[#15803D]">
            {user?.role}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-name"
              className="block text-sm font-medium text-[#1E293B]"
            >
              {t('auth.name', 'Full Name')}
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B]"
            />
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="block text-sm font-medium text-[#1E293B]"
            >
              {t('auth.email', 'Email Address')}
            </label>
            <input
              id="profile-email"
              type="email"
              value={user?.email || ''}
              disabled
              className="mt-1.5 w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm text-[#64748B]"
            />
          </div>

          <div>
            <label
              htmlFor="profile-phone"
              className="block text-sm font-medium text-[#1E293B]"
            >
              {t('auth.phone', 'Phone Number')}
            </label>
            <input
              id="profile-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B]"
            />
          </div>

          <div>
            <label
              htmlFor="profile-language"
              className="block text-sm font-medium text-[#1E293B]"
            >
              {t('profile.languageLabel', 'Preferred Language')}
            </label>
            <select
              id="profile-language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B]"
            >
              <option value="en">English</option>
              <option value="kn">ಕನ್ನಡ (Kannada)</option>
            </select>
          </div>
        </div>

        <label className="mt-4 flex items-center gap-2.5 text-sm text-[#1E293B]">
          <input
            type="checkbox"
            checked={emailNotifications}
            onChange={(e) => setEmailNotifications(e.target.checked)}
            className="h-4 w-4 rounded border-[#E2E8F0] accent-[#15803D]"
          />
          <span>
            {t(
              'profile.emailNotifLabel',
              'Email notifications on status updates'
            )}
          </span>
        </label>

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={savingProfile}
            className="rounded-md bg-[#15803D] px-4 py-2 text-sm font-semibold text-white transition duration-150 hover:bg-[#166534] disabled:opacity-60"
          >
            {savingProfile
              ? t('profile.saving', 'Saving...')
              : t('profile.saveChanges', 'Save Profile')}
          </button>
        </div>
      </form>

      {/* Change password form */}
      <form
        onSubmit={handleChangePassword}
        className="rounded-lg border border-[#E2E8F0] bg-white p-6 shadow-sm"
      >
        <div className="mb-4 flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
          <KeyRound className="h-5 w-5 text-[#15803D]" />
          <h2 className="text-base font-semibold text-[#1E293B]">
            {t('profile.passwordSection', 'Change Password')}
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="curr-pass"
              className="block text-sm font-medium text-[#1E293B]"
            >
              {t('profile.currentPassword', 'Current Password')}
            </label>
            <input
              id="curr-pass"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B]"
            />
          </div>

          <div>
            <label
              htmlFor="new-pass"
              className="block text-sm font-medium text-[#1E293B]"
            >
              {t('profile.newPassword', 'New Password')}
            </label>
            <input
              id="new-pass"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="mt-1.5 w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B]"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={savingPassword}
            className="rounded-md border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-semibold text-[#1E293B] transition duration-150 hover:bg-[#F8FAFC] disabled:opacity-60"
          >
            {savingPassword
              ? 'Updating...'
              : t('profile.updatePassword', 'Update Password')}
          </button>
        </div>
      </form>
    </div>
  )
}

export default ProfilePage
