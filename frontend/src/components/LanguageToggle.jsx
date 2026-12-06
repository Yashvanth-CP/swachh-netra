import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'

function LanguageToggle() {
  const { i18n } = useTranslation()
  const { updateLanguage } = useAuth()
  const current = i18n.language === 'kn' ? 'kn' : 'en'

  return (
    <div
      className="inline-flex items-center rounded-md border border-[#E2E8F0] bg-white p-0.5 text-xs font-semibold"
      role="group"
      aria-label="Language switcher"
    >
      <button
        type="button"
        onClick={() => updateLanguage('en')}
        className={`rounded px-2 py-1 transition duration-150 ${
          current === 'en'
            ? 'bg-[#15803D] text-white'
            : 'text-[#64748B] hover:text-[#1E293B]'
        }`}
      >
        EN
      </button>
      <span className="px-0.5 text-[#CBD5E1]">|</span>
      <button
        type="button"
        onClick={() => updateLanguage('kn')}
        className={`rounded px-2 py-1 transition duration-150 ${
          current === 'kn'
            ? 'bg-[#15803D] text-white'
            : 'text-[#64748B] hover:text-[#1E293B]'
        }`}
      >
        ಕನ್ನಡ
      </button>
    </div>
  )
}

export default LanguageToggle
