import { AlertTriangle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { getStatusMeta } from '../utils/statusConfig'

export function StatusBadge({ status, isOverdue = false }) {
  const { t } = useTranslation()
  const meta = getStatusMeta(status)

  return (
    <div className="inline-flex flex-wrap items-center gap-1.5">
      <span
        className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold"
        style={{
          color: meta.textColor,
          backgroundColor: meta.bgColor,
        }}
      >
        <span
          className="h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: meta.pinColor }}
        />
        {t(`status.${meta.key}`, meta.label)}
      </span>

      {isOverdue && (
        <span className="inline-flex items-center gap-1 rounded-full border border-[#B91C1C] bg-white px-2 py-0.5 text-xs font-semibold text-[#B91C1C]">
          <AlertTriangle className="h-3 w-3" />
          {t('status.overdue', 'Overdue')}
        </span>
      )}
    </div>
  )
}

export default StatusBadge
