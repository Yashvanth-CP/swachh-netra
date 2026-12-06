import { useCallback, useEffect, useState } from 'react'
import {
  Camera,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  MapPin,
  Play,
  X,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { getCrewTasks, updateCrewTaskStatus } from '../../api/crew'
import EmptyState from '../../components/EmptyState'
import Pagination from '../../components/Pagination'
import { CardListSkeleton } from '../../components/Skeletons'
import StatusBadge from '../../components/StatusBadge'
import { formatDate } from '../../utils/formatDate'
import { getCategoryLabel } from '../../utils/statusConfig'
import { toLeafletCoords } from '../../utils/swapCoords'

function CrewTasksPage() {
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState({ items: [], total: 0, page: 1, limit: 10, pages: 1 })
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState('')

  // Resolve dialog state
  const [resolveTask, setResolveTask] = useState(null)
  const [afterFile, setAfterFile] = useState(null)
  const [afterPreview, setAfterPreview] = useState('')
  const [note, setNote] = useState('')
  const [resolving, setResolving] = useState(false)

  const loadTasks = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getCrewTasks({ status: statusFilter, page, limit: 10 })
      setData(res)
    } catch {
      // Handled by interceptor
    } finally {
      setLoading(false)
    }
  }, [statusFilter, page])

  useEffect(() => {
    loadTasks()
  }, [loadTasks])

  useEffect(() => {
    return () => {
      if (afterPreview) URL.revokeObjectURL(afterPreview)
    }
  }, [afterPreview])

  const closeResolveModal = useCallback(() => {
    setResolveTask(null)
    setAfterFile(null)
    if (afterPreview) URL.revokeObjectURL(afterPreview)
    setAfterPreview('')
    setNote('')
  }, [afterPreview])

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && resolveTask) {
        closeResolveModal()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [resolveTask, closeResolveModal])

  const handleStartWork = async (task) => {
    setBusyId(task.id)
    try {
      const formData = new FormData()
      formData.append('new_status', 'in_progress')
      await updateCrewTaskStatus(task.id, formData)
      toast.success(`Started work on ${task.id}`)
      await loadTasks()
    } catch {
      // Handled by interceptor
    } finally {
      setBusyId('')
    }
  }

  const openResolveModal = (task) => {
    setResolveTask(task)
    setAfterFile(null)
    if (afterPreview) URL.revokeObjectURL(afterPreview)
    setAfterPreview('')
    setNote('')
  }

  const handleAfterPhotoChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const valid = ['image/jpeg', 'image/png', 'image/webp']
    if (!valid.includes(file.type)) {
      toast.error('Please upload a JPG, PNG, or WebP image')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Photo must be 5 MB or smaller')
      return
    }
    if (afterPreview) URL.revokeObjectURL(afterPreview)
    setAfterFile(file)
    setAfterPreview(URL.createObjectURL(file))
  }

  const handleResolveSubmit = async (e) => {
    e.preventDefault()
    if (!resolveTask) return
    if (!afterFile) {
      toast.error('An after-cleanup photo is required to mark resolved')
      return
    }
    setResolving(true)
    try {
      const formData = new FormData()
      formData.append('new_status', 'resolved')
      formData.append('after_photo', afterFile)
      if (note.trim()) formData.append('note', note.trim())

      await updateCrewTaskStatus(resolveTask.id, formData)
      toast.success(`Task ${resolveTask.id} marked resolved!`)
      closeResolveModal()
      await loadTasks()
    } catch {
      // Handled by interceptor
    } finally {
      setResolving(false)
    }
  }

  const filterTabs = [
    { key: '', label: 'All Tasks' },
    { key: 'assigned', label: 'Assigned' },
    { key: 'in_progress', label: 'In Progress' },
    { key: 'resolved', label: 'Resolved' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E293B]">My Assigned Tasks</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Navigate to reported locations, update progress, and upload an after-cleanup photo to close tasks.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {filterTabs.map((tab) => (
          <button
            key={tab.key || 'all'}
            type="button"
            onClick={() => {
              setStatusFilter(tab.key)
              setPage(1)
            }}
            className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition duration-150 ${
              statusFilter === tab.key
                ? 'border-[#15803D] bg-[#15803D] text-white'
                : 'border-[#E2E8F0] bg-white text-[#1E293B] hover:bg-[#F8FAFC]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <CardListSkeleton count={3} />
      ) : data.items.length === 0 ? (
        <EmptyState
          icon={ClipboardCheck}
          title="No tasks in this queue"
          description="When municipal administrators assign complaints to you, they will appear here."
        />
      ) : (
        <div className="space-y-4">
          {data.items.map((task) => {
            const [lat, lng] = toLeafletCoords(task.location?.coordinates)
            const mapsUrl = `https://www.google.com/maps?q=${lat},${lng}`

            return (
              <div
                key={task.id}
                className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white shadow-sm"
              >
                <div className="flex flex-col sm:flex-row">
                  <div className="h-44 w-full shrink-0 bg-[#F1F5F9] sm:h-auto sm:w-48">
                    <img
                      src={task.photos?.[0]}
                      alt={task.title}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#64748B]">
                          {task.id} • {getCategoryLabel(task.category)}
                        </span>
                        <StatusBadge
                          status={task.status}
                          isOverdue={task.is_overdue}
                        />
                      </div>

                      <h2 className="mt-1.5 text-base font-semibold text-[#1E293B]">
                        {task.title}
                      </h2>

                      <p className="mt-1 text-xs text-[#64748B]">
                        {task.description}
                      </p>

                      <p className="mt-2 flex items-start gap-1.5 text-xs text-[#1E293B]">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15803D]" />
                        <span>{task.address}</span>
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-3">
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Open in Maps
                        </a>
                        <span>Reported: {formatDate(task.created_at)}</span>
                      </div>

                      <div>
                        {task.status === 'assigned' && (
                          <button
                            type="button"
                            disabled={busyId === task.id}
                            onClick={() => handleStartWork(task)}
                            className="inline-flex items-center gap-1.5 rounded-md bg-[#15803D] px-4 py-2 text-xs font-semibold text-white transition duration-150 hover:bg-[#166534] disabled:opacity-60"
                          >
                            <Play className="h-3.5 w-3.5" />
                            {busyId === task.id ? 'Starting...' : 'Start work'}
                          </button>
                        )}

                        {task.status === 'in_progress' && (
                          <button
                            type="button"
                            onClick={() => openResolveModal(task)}
                            className="inline-flex items-center gap-1.5 rounded-md bg-[#15803D] px-4 py-2 text-xs font-semibold text-white transition duration-150 hover:bg-[#166534]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Mark resolved
                          </button>
                        )}

                        {task.status === 'resolved' && task.after_photo && (
                          <span className="text-xs font-medium text-[#15803D]">
                            Closed {formatDate(task.resolved_at)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}

          <Pagination
            page={data.page}
            pages={data.pages}
            total={data.total}
            limit={data.limit}
            onPageChange={setPage}
          />
        </div>
      )}

      {/* Mark Resolved Modal Dialog */}
      {resolveTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#1E293B]/40"
            onClick={closeResolveModal}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Mark task resolved"
            className="relative z-50 w-full max-w-md rounded-lg border border-[#E2E8F0] bg-white p-6 shadow-xl"
          >
            <div className="mb-4 flex items-start justify-between gap-2">
              <div>
                <span className="text-xs font-semibold text-[#64748B]">
                  {resolveTask.id}
                </span>
                <h2 className="text-lg font-bold text-[#1E293B]">
                  Mark Task Resolved
                </h2>
              </div>
              <button
                type="button"
                onClick={closeResolveModal}
                aria-label="Close modal"
                className="rounded p-1 text-[#64748B] hover:text-[#1E293B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleResolveSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#1E293B]">
                  After-Cleanup Photo <span className="text-[#B91C1C]">*</span>
                </label>

                <label className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-6 text-center hover:border-[#15803D] hover:bg-[#F0FDF4]">
                  <Camera className="mb-1.5 h-6 w-6 text-[#15803D]" />
                  <span className="text-xs font-medium text-[#1E293B]">
                    {afterFile ? afterFile.name : 'Upload after-cleanup photo'}
                  </span>
                  <span className="mt-0.5 text-[11px] text-[#64748B]">
                    Required (JPG, PNG, or WebP, max 5 MB)
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    capture="environment"
                    onChange={handleAfterPhotoChange}
                    className="sr-only"
                  />
                </label>

                {afterPreview && (
                  <img
                    src={afterPreview}
                    alt="After cleanup preview"
                    className="mt-3 h-40 w-full rounded-md border border-[#E2E8F0] object-cover"
                  />
                )}
              </div>

              <div>
                <label
                  htmlFor="crew-resolve-note"
                  className="block text-sm font-medium text-[#1E293B]"
                >
                  Resolution Note (optional)
                </label>
                <textarea
                  id="crew-resolve-note"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Describe the cleanup performed..."
                  className="mt-1.5 w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeResolveModal}
                  className="rounded-md border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#1E293B] hover:bg-[#F8FAFC]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resolving}
                  className="rounded-md bg-[#15803D] px-4 py-2 text-sm font-semibold text-white transition duration-150 hover:bg-[#166534] disabled:opacity-60"
                >
                  {resolving ? 'Submitting...' : 'Confirm Resolved'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default CrewTasksPage
