import { useEffect, useState } from 'react'
import { ArrowLeft, Calendar, MapPin, MessageSquare, Tag } from 'lucide-react'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { MapContainer, Marker, TileLayer } from 'react-leaflet'
import { Link, useParams } from 'react-router-dom'
import { getComplaintById, submitFeedback } from '../../api/complaints'
import BeforeAfter from '../../components/BeforeAfter'
import { createStatusPinIcon } from '../../components/MapHelpers'
import RatingStars from '../../components/RatingStars'
import { CardListSkeleton } from '../../components/Skeletons'
import StatusBadge from '../../components/StatusBadge'
import Timeline from '../../components/Timeline'
import { formatDate } from '../../utils/formatDate'
import { getCategoryLabel } from '../../utils/statusConfig'
import { toLeafletCoords } from '../../utils/swapCoords'

function ComplaintDetailPage() {
  const { t } = useTranslation()
  const { id } = useParams()

  const [complaint, setComplaint] = useState(null)
  const [loading, setLoading] = useState(true)

  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submittingFeedback, setSubmittingFeedback] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    getComplaintById(id)
      .then((res) => {
        if (active) setComplaint(res)
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id])

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault()
    setSubmittingFeedback(true)
    try {
      const updated = await submitFeedback(complaint.id, {
        rating,
        comment: comment.trim(),
      })
      setComplaint(updated)
      toast.success('Thank you for your feedback!')
    } catch {
      // Handled by API interceptor
    } finally {
      setSubmittingFeedback(false)
    }
  }

  if (loading) {
    return <CardListSkeleton count={2} />
  }

  if (!complaint) {
    return (
      <div className="rounded-lg border border-[#E2E8F0] bg-white p-8 text-center shadow-sm">
        <p className="text-sm text-[#64748B]">Complaint could not be loaded.</p>
        <Link
          to="/citizen"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D]"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('citizen.detailBack', 'Back to My Complaints')}
        </Link>
      </div>
    )
  }

  const coords = toLeafletCoords(complaint.location?.coordinates)

  return (
    <div className="space-y-6">
      <Link
        to="/citizen"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#15803D]"
      >
        <ArrowLeft className="h-4 w-4" />
        {t('citizen.detailBack', 'Back to My Complaints')}
      </Link>

      {/* Main Details Card */}
      <div className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white shadow-sm">
        <div className="grid lg:grid-cols-5">
          <div className="bg-[#F1F5F9] lg:col-span-2">
            <img
              src={complaint.photos?.[0]}
              alt={complaint.title}
              className="h-64 w-full object-cover lg:h-full"
            />
          </div>

          <div className="space-y-4 p-6 lg:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#64748B]">
                {complaint.id}
              </span>
              <StatusBadge
                status={complaint.status}
                isOverdue={complaint.is_overdue}
              />
            </div>

            <h1 className="text-xl font-bold text-[#1E293B]">
              {complaint.title}
            </h1>

            <p className="text-sm leading-relaxed text-[#64748B]">
              {complaint.description}
            </p>

            <div className="space-y-2 border-t border-[#E2E8F0] pt-4 text-xs text-[#64748B]">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                <span className="text-[#1E293B]">{complaint.address}</span>
              </p>
              <p className="flex items-center gap-2">
                <Tag className="h-4 w-4 text-[#15803D]" />
                <span>
                  {t(
                    `category.${complaint.category}`,
                    getCategoryLabel(complaint.category)
                  )}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#64748B]" />
                <span>{formatDate(complaint.created_at)}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Before / After Comparison when resolved */}
      {complaint.status === 'resolved' && complaint.after_photo && (
        <BeforeAfter
          beforeUrl={complaint.photos?.[0]}
          afterUrl={complaint.after_photo}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Status Timeline */}
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-[#1E293B]">
            {t('citizen.timelineTitle', 'Status Timeline')}
          </h2>
          <Timeline history={complaint.status_history} />

          {complaint.crew_note && (
            <div className="mt-5 rounded-md border border-[#DCFCE7] bg-[#F0FDF4] p-3 text-xs">
              <p className="font-semibold text-[#15803D]">
                {t('citizen.crewNoteTitle', 'Crew Resolution Note')}
              </p>
              <p className="mt-1 text-[#1E293B]">{complaint.crew_note}</p>
            </div>
          )}
        </div>

        {/* Mini Map */}
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-[#1E293B]">
            Location
          </h2>
          <div className="h-64 w-full overflow-hidden rounded-md border border-[#E2E8F0]">
            <MapContainer
              center={coords}
              zoom={15}
              className="h-full w-full"
              scrollWheelZoom={false}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker
                position={coords}
                icon={createStatusPinIcon(
                  complaint.status,
                  complaint.is_overdue
                )}
              />
            </MapContainer>
          </div>
        </div>
      </div>

      {/* Feedback section for resolved complaints */}
      {complaint.status === 'resolved' && (
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-6 shadow-sm">
          {complaint.feedback ? (
            <div>
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-[#15803D]" />
                <h2 className="text-base font-semibold text-[#1E293B]">
                  {t('citizen.feedbackSubmitted', 'Your Feedback')}
                </h2>
              </div>
              <div className="mt-3">
                <RatingStars value={complaint.feedback.rating} readOnly />
              </div>
              {complaint.feedback.comment && (
                <p className="mt-2 text-sm text-[#64748B]">
                  “{complaint.feedback.comment}”
                </p>
              )}
            </div>
          ) : (
            <form onSubmit={handleFeedbackSubmit} className="space-y-4">
              <div>
                <h2 className="text-base font-semibold text-[#1E293B]">
                  {t('citizen.feedbackTitle', 'Rate This Cleanup')}
                </h2>
                <p className="mt-1 text-xs text-[#64748B]">
                  {t(
                    'citizen.feedbackSubtitle',
                    'Let the municipality know how satisfied you are with the resolution.'
                  )}
                </p>
              </div>

              <div>
                <RatingStars value={rating} onChange={setRating} />
              </div>

              <div>
                <label
                  htmlFor="feedback-comment"
                  className="block text-xs font-medium text-[#1E293B]"
                >
                  {t('citizen.feedbackComment', 'Comment (optional)')}
                </label>
                <textarea
                  id="feedback-comment"
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share how well the area was cleaned..."
                  className="mt-1.5 w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B]"
                />
              </div>

              <button
                type="submit"
                disabled={submittingFeedback}
                className="rounded-md bg-[#15803D] px-4 py-2 text-sm font-semibold text-white transition duration-150 hover:bg-[#166534] disabled:opacity-60"
              >
                {submittingFeedback
                  ? 'Submitting...'
                  : t('citizen.feedbackSubmit', 'Submit Feedback')}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  )
}

export default ComplaintDetailPage
