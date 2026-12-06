import { Database } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { USE_MOCK } from '../api/config'

function DemoFooterRibbon() {
  const { t } = useTranslation()
  if (!USE_MOCK) return null

  return (
    <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F0FDF4] px-3 py-1 text-xs font-medium text-[#15803D]">
      <Database className="h-3.5 w-3.5" />
      <span>{t('demoRibbon', 'Demo data — running in offline mock mode')}</span>
    </div>
  )
}

export default DemoFooterRibbon
