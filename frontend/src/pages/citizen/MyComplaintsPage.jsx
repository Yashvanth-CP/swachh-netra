import { useEffect, useState } from 'react'
import { ClipboardList, PlusCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { getMyComplaints } from '../../api/complaints'
import ComplaintCard from '../../components/ComplaintCard'
import EmptyState from '../../components/EmptyState'
import Pagination from '../../components/Pagination'
import { CardListSkeleton } from '../../components/Skeletons'
import { STATUS_ORDER, getStatusMeta } from '../../utils/statusConfig'

function MyComplaintsPage() {
  const { t } = useTranslation()
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState({ items: [], total: 0, page: 1, limit: 10, pages: 1 })
  const [counts, setCounts] = useState({ all: 0, submitted: 0, assigned: 0, in_progress: 0, resolved: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)
    getMyComplaints({ status: statusFilter, page, limit: 10 })
      .then((res) => {
        if (active) setData(res)
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [statusFilter, page])

  // Load summary counts across statuses once
  useEffect(() => {
    let active = true
    getMyComplaints({ page: 1, limit: 100 })
      .then((res) => {
        if (!active) return
        const items = res.items || []
        const nextCounts = {
          all: res.total || items.length,
          submitted: 0,
          assigned: 0,
          in_progress: 0,
          resolved: 0,
        }
        items.forEach((c) => {
          if (nextCounts[c.status] !== undefined) nextCounts[c.status] += 1
        })
        setCounts(nextCounts)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const handleFilterChange = (nextStatus) => {
    setStatusFilter(nextStatus)
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1E293B]">
            {t('citizen.myTitle', 'My Complaints')}
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            {t(
              'citizen.mySubtitle',
              'Track the status of your reported waste issues and leave feedback once resolved.'
            )}
          </p>
        </div>

        <Link
          to="/citizen/report"
          className="inline-flex items-center gap-2 rounded-md bg-[#15803D] px-4 py-2.5 text-sm font-semibold text-white transition duration-150 hover:bg-[#166534]"
        >
          <PlusCircle className="h-4 w-4" />
          {t('citizen.reportNew', 'Report an Issue')}
        </Link>
      </div>

      {/* Status filter pills with counts */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => handleFilterChange('')}
          className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition duration-150 ${
            statusFilter === ''
              ? 'border-[#15803D] bg-[#15803D] text-white'
              : 'border-[#E2E8F0] bg-white text-[#1E293B] hover:bg-[#F8FAFC]'
          }`}
        >
          {t('citizen.filterAll', 'All')} ({counts.all})
        </button>

        {STATUS_ORDER.map((key) => {
          const meta = getStatusMeta(key)
          const active = statusFilter === key
          return (
            <button
              key={key}
              type="button"
              onClick={() => handleFilterChange(key)}
              className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition duration-150 ${
                active
                  ? 'border-[#15803D] bg-[#F0FDF4] text-[#15803D]'
                  : 'border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              {t(`status.${key}`, meta.label)} ({counts[key] ?? 0})
            </button>
          )
        })}
      </div>

      {loading ? (
        <CardListSkeleton count={3} />
      ) : data.items.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={t('citizen.emptyTitle', 'No complaints found')}
          description={t(
            'citizen.emptyDesc',
            'You have not submitted any complaints matching this filter yet.'
          )}
          action={
            <Link
              to="/citizen/report"
              className="inline-flex items-center gap-2 rounded-md bg-[#15803D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#166534]"
            >
              <PlusCircle className="h-4 w-4" />
              {t('citizen.reportNew', 'Report an Issue')}
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {data.items.map((complaint) => (
            <ComplaintCard
              key={complaint.id}
              complaint={complaint}
              to={`/citizen/complaints/${complaint.id}`}
            />
          ))}

          <Pagination
            page={data.page}
            pages={data.pages}
            total={data.total}
            limit={data.limit}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  )
}

export default MyComplaintsPage
