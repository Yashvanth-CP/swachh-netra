import { useCallback, useEffect, useState } from 'react'
import { Download, Search, UserCheck, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { useSearchParams } from 'react-router-dom'
import {
  assignComplaint,
  exportComplaintsCsv,
  getAdminComplaints,
  getCrews,
} from '../../api/admin'
import { getComplaintById } from '../../api/complaints'
import BeforeAfter from '../../components/BeforeAfter'
import EmptyState from '../../components/EmptyState'
import Pagination from '../../components/Pagination'
import { TableSkeleton } from '../../components/Skeletons'
import StatusBadge from '../../components/StatusBadge'
import Timeline from '../../components/Timeline'
import { formatDate } from '../../utils/formatDate'
import {
  CATEGORY_KEYS,
  STATUS_ORDER,
  getCategoryLabel,
  getStatusMeta,
} from '../../utils/statusConfig'

function AdminComplaintsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const highlightId = searchParams.get('highlight') || ''

  const [status, setStatus] = useState('')
  const [category, setCategory] = useState('')
  const [q, setQ] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [sort, setSort] = useState('newest')
  const [overdueOnly, setOverdueOnly] = useState(false)
  const [page, setPage] = useState(1)

  const [data, setData] = useState({ items: [], total: 0, page: 1, limit: 15, pages: 1 })
  const [crews, setCrews] = useState([])
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)

  // Side drawer state
  const [selected, setSelected] = useState(null)
  const [selectedCrewId, setSelectedCrewId] = useState('')
  const [assigning, setAssigning] = useState(false)

  const loadComplaints = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getAdminComplaints({
        status,
        category,
        q,
        from,
        to,
        sort,
        overdue: overdueOnly,
        page,
        limit: 15,
      })
      setData(res)
    } catch {
      // Handled by interceptor
    } finally {
      setLoading(false)
    }
  }, [status, category, q, from, to, sort, overdueOnly, page])

  const loadCrews = useCallback(async () => {
    try {
      const res = await getCrews()
      setCrews(res || [])
    } catch {
      // Ignore
    }
  }, [])

  useEffect(() => {
    loadComplaints()
  }, [loadComplaints])

  useEffect(() => {
    loadCrews()
  }, [loadCrews])

  useEffect(() => {
    if (!highlightId) return
    getComplaintById(highlightId)
      .then((item) => {
        setSelected(item)
        setSelectedCrewId(item.assigned_crew?.id || '')
      })
      .catch(() => {})
  }, [highlightId])

  const openDrawer = (item) => {
    setSelected(item)
    setSelectedCrewId(item.assigned_crew?.id || '')
  }

  const closeDrawer = useCallback(() => {
    setSelected(null)
    if (highlightId) {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.delete('highlight')
      setSearchParams(nextParams, { replace: true })
    }
  }, [highlightId, searchParams, setSearchParams])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && selected) {
        closeDrawer()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [selected, closeDrawer])

  const handleAssign = async (e) => {
    e.preventDefault()
    if (!selected || !selectedCrewId) {
      toast.error('Please select a crew member')
      return
    }
    setAssigning(true)
    try {
      const updated = await assignComplaint(selected.id, {
        crew_id: selectedCrewId,
      })
      setSelected(updated)
      toast.success(`Assigned ${updated.id} to ${updated.assigned_crew?.name}`)
      await Promise.all([loadComplaints(), loadCrews()])
    } catch {
      // Handled by interceptor
    } finally {
      setAssigning(false)
    }
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      await exportComplaintsCsv({ status, from, to })
      toast.success('CSV export started')
    } catch {
      // Handled by interceptor
    } finally {
      setExporting(false)
    }
  }

  const canAssign =
    selected && ['submitted', 'assigned'].includes(selected.status)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1E293B]">Complaints</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Filter, inspect, assign crews, and export municipal grievance records.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={exporting}
          className="inline-flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-semibold text-[#1E293B] transition duration-150 hover:bg-[#F8FAFC] disabled:opacity-60"
        >
          <Download className="h-4 w-4 text-[#15803D]" />
          {exporting ? 'Exporting...' : 'Export CSV'}
        </button>
      </div>

      {/* Filters bar */}
      <div className="grid gap-3 rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
          <input
            type="text"
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setPage(1)
            }}
            placeholder="Search ID, title, address, citizen..."
            className="w-full rounded-md border border-[#E2E8F0] bg-white py-2 pl-9 pr-3 text-sm text-[#1E293B]"
          />
        </div>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value)
            setPage(1)
          }}
          aria-label="Filter by status"
          className="rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B]"
        >
          <option value="">All Statuses</option>
          {STATUS_ORDER.map((s) => (
            <option key={s} value={s}>
              {getStatusMeta(s).label}
            </option>
          ))}
        </select>

        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value)
            setPage(1)
          }}
          aria-label="Filter by category"
          className="rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B]"
        >
          <option value="">All Categories</option>
          {CATEGORY_KEYS.map((c) => (
            <option key={c} value={c}>
              {getCategoryLabel(c)}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value)
            setPage(1)
          }}
          aria-label="Sort order"
          className="rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B]"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>

        <label className="flex items-center gap-2 rounded-md border border-[#E2E8F0] px-3 py-2 text-xs font-medium text-[#1E293B]">
          <input
            type="checkbox"
            checked={overdueOnly}
            onChange={(e) => {
              setOverdueOnly(e.target.checked)
              setPage(1)
            }}
            className="h-4 w-4 accent-[#B91C1C]"
          />
          <span>Overdue Only</span>
        </label>

        <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-3">
          <label className="text-xs font-medium text-[#64748B]">From:</label>
          <input
            type="date"
            value={from}
            onChange={(e) => {
              setFrom(e.target.value)
              setPage(1)
            }}
            className="rounded-md border border-[#E2E8F0] px-2.5 py-1.5 text-xs text-[#1E293B]"
          />
          <label className="ml-2 text-xs font-medium text-[#64748B]">To:</label>
          <input
            type="date"
            value={to}
            onChange={(e) => {
              setTo(e.target.value)
              setPage(1)
            }}
            className="rounded-md border border-[#E2E8F0] px-2.5 py-1.5 text-xs text-[#1E293B]"
          />
        </div>
      </div>

      {/* Complaints Table */}
      {loading ? (
        <TableSkeleton rows={8} />
      ) : data.items.length === 0 ? (
        <EmptyState
          title="No matching complaints"
          description="Try clearing or adjusting your status, category, or search filters."
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Title & Address</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Crew</th>
                    <th className="px-4 py-3">Reported</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {data.items.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => openDrawer(item)}
                      className="cursor-pointer transition duration-150 hover:bg-[#F8FAFC]"
                    >
                      <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-[#1E293B]">
                        {item.id}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#1E293B]">{item.title}</p>
                        <p className="text-xs text-[#64748B] line-clamp-1">
                          {item.address}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-[#64748B]">
                        {getCategoryLabel(item.category)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <StatusBadge
                          status={item.status}
                          isOverdue={item.is_overdue}
                        />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-[#1E293B]">
                        {item.assigned_crew?.name || (
                          <span className="text-[#64748B]">Unassigned</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-[#64748B]">
                        {formatDate(item.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination
            page={data.page}
            pages={data.pages}
            total={data.total}
            limit={data.limit}
            onPageChange={setPage}
          />
        </>
      )}

      {/* Side Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-[#1E293B]/30"
            onClick={closeDrawer}
          />
          <div
            role="dialog"
            aria-label={`Complaint ${selected.id} details`}
            className="relative z-50 flex h-full w-full max-w-xl flex-col overflow-y-auto bg-white shadow-xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E2E8F0] bg-white px-6 py-4">
              <div>
                <span className="text-xs font-semibold text-[#64748B]">
                  {selected.id}
                </span>
                <h2 className="text-base font-bold text-[#1E293B]">
                  {selected.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close details drawer"
                className="rounded-md border border-[#E2E8F0] p-1.5 text-[#64748B] hover:text-[#1E293B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusBadge
                  status={selected.status}
                  isOverdue={selected.is_overdue}
                />
                <span className="text-xs text-[#64748B]">
                  Citizen: <strong className="text-[#1E293B]">{selected.citizen?.name}</strong>
                </span>
              </div>

              <img
                src={selected.photos?.[0]}
                alt={selected.title}
                className="h-52 w-full rounded-lg border border-[#E2E8F0] object-cover"
              />

              <div className="space-y-1.5 text-sm">
                <p className="text-[#1E293B]">{selected.description}</p>
                <p className="text-xs text-[#64748B]">{selected.address}</p>
              </div>

              {/* Assign / Reassign Form */}
              <form
                onSubmit={handleAssign}
                className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4"
              >
                <label
                  htmlFor="assign-crew-select"
                  className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#1E293B]"
                >
                  <UserCheck className="h-4 w-4 text-[#15803D]" />
                  {selected.status === 'assigned'
                    ? 'Reassign Crew Member'
                    : 'Assign to Crew Member'}
                </label>

                <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                  <select
                    id="assign-crew-select"
                    value={selectedCrewId}
                    onChange={(e) => setSelectedCrewId(e.target.value)}
                    disabled={!canAssign || assigning}
                    className="flex-1 rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B] disabled:bg-[#F1F5F9] disabled:text-[#64748B]"
                  >
                    <option value="">Select crew member...</option>
                    {crews.map((crew) => (
                      <option key={crew.id} value={crew.id}>
                        {crew.name} ({crew.active_tasks} active tasks)
                      </option>
                    ))}
                  </select>

                  <button
                    type="submit"
                    disabled={!canAssign || assigning}
                    className="rounded-md bg-[#15803D] px-4 py-2 text-sm font-semibold text-white transition duration-150 hover:bg-[#166534] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {assigning
                      ? 'Saving...'
                      : selected.status === 'assigned'
                        ? 'Reassign'
                        : 'Assign'}
                  </button>
                </div>

                {!canAssign && (
                  <p className="mt-2 text-xs text-[#64748B]">
                    Reassignment is only available while status is Submitted or Assigned.
                  </p>
                )}
              </form>

              {selected.after_photo && (
                <BeforeAfter
                  beforeUrl={selected.photos?.[0]}
                  afterUrl={selected.after_photo}
                />
              )}

              <div>
                <h3 className="mb-3 text-sm font-semibold text-[#1E293B]">
                  Status Timeline
                </h3>
                <Timeline history={selected.status_history} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminComplaintsPage
