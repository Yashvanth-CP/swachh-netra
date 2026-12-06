import { Calendar, MapPin, Tag } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { formatDate } from '../utils/formatDate'
import { getCategoryLabel } from '../utils/statusConfig'
import StatusBadge from './StatusBadge'

function ComplaintCard({ complaint, to }) {
  const { t } = useTranslation()

  return (
    <Link
      to={to}
      className="group flex flex-col overflow-hidden rounded-lg border border-[#E2E8F0] bg-white shadow-sm transition duration-150 hover:border-[#15803D]/40"
    >
      <div className="flex flex-col sm:flex-row">
        <div className="h-44 w-full shrink-0 bg-[#F1F5F9] sm:h-auto sm:w-44">
          <img
            src={complaint.photos?.[0]}
            alt={complaint.title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>

        <div className="flex flex-1 flex-col justify-between p-4">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <span className="text-xs font-semibold text-[#64748B]">
                {complaint.id}
              </span>
              <StatusBadge
                status={complaint.status}
                isOverdue={complaint.is_overdue}
              />
            </div>

            <h3 className="mt-1.5 text-base font-semibold text-[#1E293B] group-hover:text-[#15803D]">
              {complaint.title}
            </h3>

            <p className="mt-1.5 flex items-start gap-1.5 text-xs text-[#64748B]">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#64748B]" />
              <span className="line-clamp-1">{complaint.address}</span>
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3 text-xs text-[#64748B]">
            <span className="inline-flex items-center gap-1 font-medium text-[#1E293B]">
              <Tag className="h-3.5 w-3.5 text-[#15803D]" />
              {t(
                `category.${complaint.category}`,
                getCategoryLabel(complaint.category)
              )}
            </span>

            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(complaint.created_at)}
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default ComplaintCard
