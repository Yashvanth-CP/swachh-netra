import { CheckCircle2, Clock, User } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatDate } from '../utils/formatDate'
import { getStatusMeta } from '../utils/statusConfig'

function Timeline({ history = [] }) {
  const { t } = useTranslation()

  if (!history.length) {
    return (
      <p className="text-sm text-[#64748B]">No timeline updates available yet.</p>
    )
  }

  return (
    <ol className="relative space-y-5 border-l-2 border-[#E2E8F0] pl-5">
      {history.map((entry, idx) => {
        const meta = getStatusMeta(entry.status)
        const isLast = idx === history.length - 1
        return (
          <li key={`${entry.status}-${entry.at}-${idx}`} className="relative">
            <span
              className="absolute -left-[27px] top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white shadow-xs"
              style={{ backgroundColor: meta.pinColor }}
            >
              {isLast && entry.status === 'resolved' && (
                <CheckCircle2 className="h-3 w-3 text-white" />
              )}
            </span>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="text-sm font-semibold"
                style={{ color: meta.textColor }}
              >
                {t(`status.${meta.key}`, meta.label)}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-[#64748B]">
                <Clock className="h-3.5 w-3.5" />
                {formatDate(entry.at)}
              </span>
            </div>

            {entry.by_name && (
              <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#64748B]">
                <User className="h-3.5 w-3.5" />
                {entry.by_name}
              </p>
            )}

            {entry.note && (
              <p className="mt-1 text-sm text-[#1E293B]">{entry.note}</p>
            )}
          </li>
        )
      })}
    </ol>
  )
}

export default Timeline
