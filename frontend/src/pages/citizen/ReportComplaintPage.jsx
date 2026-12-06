import { useEffect, useState } from 'react'
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  MapPin,
  Sparkles,
  Upload,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { checkPhoto, reverseGeocode } from '../../api/aiGeo'
import { createComplaint, getNearbyComplaints } from '../../api/complaints'
import MapPicker from '../../components/MapPicker'
import StatusBadge from '../../components/StatusBadge'
import { CATEGORY_KEYS, getCategoryLabel } from '../../utils/statusConfig'
import { BENGALURU_CENTER } from '../../utils/swapCoords'

function ReportComplaintPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const [step, setStep] = useState(1)

  // Step 1: Photo + AI check
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState('')
  const [aiChecking, setAiChecking] = useState(false)
  const [aiHint, setAiHint] = useState(null)

  // Step 2: Location + Reverse Geocode + Nearby check
  const [lat, setLat] = useState(BENGALURU_CENTER[0])
  const [lng, setLng] = useState(BENGALURU_CENTER[1])
  const [address, setAddress] = useState('')
  const [loadingAddress, setLoadingAddress] = useState(false)
  const [nearby, setNearby] = useState([])

  // Step 3: Details
  const [category, setCategory] = useState('garbage')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')

  // Step 4: Submit
  const [submitting, setSubmitting] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview)
    }
  }, [photoPreview])

  useEffect(() => {
    if (step !== 2 && step !== 4) return
    let active = true
    setLoadingAddress(true)
    Promise.all([
      reverseGeocode(lat, lng).catch(() => ({ address: '' })),
      getNearbyComplaints({ lat, lng, radius_m: 500 }).catch(() => []),
    ]).then(([geoRes, nearbyRes]) => {
      if (!active) return
      setAddress(geoRes?.address || '')
      setNearby(Array.isArray(nearbyRes) ? nearbyRes : [])
      setLoadingAddress(false)
    })
    return () => {
      active = false
    }
  }, [lat, lng, step])

  const handlePhotoSelect = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    const validTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!validTypes.includes(file.type)) {
      toast.error('Please upload a JPG, PNG, or WebP image')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Photo must be 5 MB or smaller')
      return
    }

    if (photoPreview) URL.revokeObjectURL(photoPreview)
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
    setAiHint(null)
    setAiChecking(true)

    try {
      const res = await checkPhoto(file)
      setAiHint(res)
    } catch {
      // Soft check — never block user
    } finally {
      setAiChecking(false)
    }
  }

  const handleLocationChange = (nextLat, nextLng) => {
    setLat(nextLat)
    setLng(nextLng)
  }

  const canProceed = () => {
    if (step === 1 && !photoFile) {
      toast.error('Please upload a photo before continuing')
      return false
    }
    if (step === 3) {
      if (!title.trim()) {
        toast.error('Please enter a short title')
        return false
      }
      if (!description.trim()) {
        toast.error('Please enter a description')
        return false
      }
    }
    return true
  }

  const handleNext = () => {
    if (!canProceed()) return
    setStep((prev) => Math.min(4, prev + 1))
  }

  const handleSubmit = async () => {
    if (!photoFile || !title.trim() || !description.trim()) return
    setSubmitting(true)
    setUploadProgress(15)
    try {
      const formData = new FormData()
      formData.append('title', title.trim())
      formData.append('description', description.trim())
      formData.append('category', category)
      formData.append('lat', String(lat))
      formData.append('lng', String(lng))
      formData.append('photo', photoFile)

      const created = await createComplaint(formData, setUploadProgress)
      toast.success(`Complaint ${created.id} submitted successfully!`)
      navigate(`/citizen/complaints/${created.id}`, { replace: true })
    } catch {
      setUploadProgress(0)
    } finally {
      setSubmitting(false)
    }
  }

  const stepLabels = [
    { id: 1, label: t('citizen.steps.photo', 'Photo') },
    { id: 2, label: t('citizen.steps.location', 'Location') },
    { id: 3, label: t('citizen.steps.details', 'Details') },
    { id: 4, label: t('citizen.steps.review', 'Review') },
  ]

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1E293B]">
          {t('citizen.reportPageTitle', 'Report a Waste Issue')}
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          {t(
            'citizen.reportPageSubtitle',
            'Follow the 4 quick steps to alert municipal sanitation crews.'
          )}
        </p>
      </div>

      {/* Stepper Header */}
      <div className="grid grid-cols-4 gap-2 rounded-lg border border-[#E2E8F0] bg-white p-3 shadow-sm">
        {stepLabels.map((s) => {
          const active = step === s.id
          const done = step > s.id
          return (
            <div
              key={s.id}
              className={`flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-semibold ${
                active
                  ? 'bg-[#15803D] text-white'
                  : done
                    ? 'bg-[#DCFCE7] text-[#15803D]'
                    : 'bg-[#F8FAFC] text-[#64748B]'
              }`}
            >
              <span>{s.id}.</span>
              <span className="truncate">{s.label}</span>
            </div>
          )
        })}
      </div>

      {/* Step Content Card */}
      <div className="rounded-lg border border-[#E2E8F0] bg-white p-6 shadow-sm">
        {step === 1 && (
          <div className="space-y-4">
            <label className="block text-sm font-semibold text-[#1E293B]">
              {t('citizen.uploadPhoto', 'Upload or Take a Photo')}
            </label>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-6 py-10 text-center transition duration-150 hover:border-[#15803D] hover:bg-[#F0FDF4]">
              <Camera className="mb-2 h-8 w-8 text-[#15803D]" />
              <span className="text-sm font-medium text-[#1E293B]">
                {photoFile ? photoFile.name : 'Choose image or open camera'}
              </span>
              <span className="mt-1 text-xs text-[#64748B]">
                {t('citizen.uploadHint', 'JPG, PNG, or WebP up to 5 MB')}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                onChange={handlePhotoSelect}
                className="sr-only"
              />
            </label>

            {photoPreview && (
              <img
                src={photoPreview}
                alt="Selected issue preview"
                className="h-64 w-full rounded-lg border border-[#E2E8F0] object-cover"
              />
            )}

            {aiChecking && (
              <div className="flex items-center gap-2 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#64748B]">
                <Sparkles className="h-4 w-4 text-[#15803D]" />
                <span>{t('citizen.aiChecking', 'Checking photo with AI assistant...')}</span>
              </div>
            )}

            {aiHint && !aiChecking && (
              <div
                className={`flex items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium ${
                  aiHint.is_garbage
                    ? 'border-[#DCFCE7] bg-[#F0FDF4] text-[#15803D]'
                    : 'border-[#FEF9C3] bg-[#FEF9C3]/50 text-[#A16207]'
                }`}
              >
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>
                  {aiHint.is_garbage
                    ? t('citizen.aiGarbage', {
                        confidence: Math.round((aiHint.confidence || 0.9) * 100),
                      })
                    : t(
                        'citizen.aiUnclear',
                        'We could not see garbage clearly, you can still submit.'
                      )}
                </span>
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <MapPicker
              lat={lat}
              lng={lng}
              address={address}
              loadingAddress={loadingAddress}
              onChange={handleLocationChange}
            />

            {nearby.length > 0 && (
              <div className="rounded-lg border border-[#FED7AA] bg-[#FFF7ED] p-4">
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#C2410C]" />
                  <div className="flex-1">
                    <h3 className="text-xs font-semibold text-[#C2410C]">
                      {t(
                        'citizen.nearbyTitle',
                        'Similar complaints nearby (within 500 m)'
                      )}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#9A3412]">
                      {t(
                        'citizen.nearbyDesc',
                        'These open reports already exist nearby. You can still submit if yours is a separate issue.'
                      )}
                    </p>
                    <ul className="mt-2 space-y-1.5">
                      {nearby.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-2 rounded border border-[#FED7AA] bg-white px-2.5 py-1.5 text-xs"
                        >
                          <span className="truncate font-medium text-[#1E293B]">
                            {item.id} • {item.title}
                          </span>
                          <StatusBadge status={item.status} />
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div>
              <label
                htmlFor="report-category"
                className="block text-sm font-medium text-[#1E293B]"
              >
                {t('citizen.categoryLabel', 'Category')}
              </label>
              <select
                id="report-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B]"
              >
                {CATEGORY_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {t(`category.${key}`, getCategoryLabel(key))}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="report-title"
                className="block text-sm font-medium text-[#1E293B]"
              >
                {t('citizen.titleLabel', 'Short Title')}
              </label>
              <input
                id="report-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t(
                  'citizen.titlePlaceholder',
                  'e.g., Overflowing bin near 4th Block bus stop'
                )}
                className="mt-1.5 w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B]"
              />
            </div>

            <div>
              <label
                htmlFor="report-desc"
                className="block text-sm font-medium text-[#1E293B]"
              >
                {t('citizen.descLabel', 'Description')}
              </label>
              <textarea
                id="report-desc"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t(
                  'citizen.descPlaceholder',
                  'Describe the issue, landmark, and urgency...'
                )}
                className="mt-1.5 w-full rounded-md border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-[#1E293B]"
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-[#1E293B]">
              Review Your Submission
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <img
                src={photoPreview}
                alt="Complaint preview"
                className="h-48 w-full rounded-md border border-[#E2E8F0] object-cover"
              />
              <div className="space-y-2 text-sm">
                <p>
                  <span className="font-semibold text-[#1E293B]">Category: </span>
                  <span className="text-[#64748B]">
                    {t(`category.${category}`, getCategoryLabel(category))}
                  </span>
                </p>
                <p>
                  <span className="font-semibold text-[#1E293B]">Title: </span>
                  <span className="text-[#64748B]">{title}</span>
                </p>
                <p>
                  <span className="font-semibold text-[#1E293B]">Description: </span>
                  <span className="text-[#64748B]">{description}</span>
                </p>
                <p className="flex items-start gap-1.5 text-xs text-[#64748B]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                  <span>{address || `${lat}, ${lng}`}</span>
                </p>
              </div>
            </div>

            {submitting && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-[#64748B]">
                  <span>Uploading report...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                  <div
                    className="h-full bg-[#15803D] transition-all duration-150"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Navigation buttons */}
        <div className="mt-6 flex items-center justify-between border-t border-[#E2E8F0] pt-4">
          <button
            type="button"
            disabled={step === 1 || submitting}
            onClick={() => setStep((prev) => Math.max(1, prev - 1))}
            className="rounded-md border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#1E293B] transition duration-150 hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t('citizen.back', 'Back')}
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="rounded-md bg-[#15803D] px-5 py-2 text-sm font-semibold text-white transition duration-150 hover:bg-[#166534]"
            >
              {t('citizen.next', 'Next')}
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="inline-flex items-center gap-2 rounded-md bg-[#15803D] px-5 py-2 text-sm font-semibold text-white transition duration-150 hover:bg-[#166534] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Upload className="h-4 w-4" />
                  {t('citizen.submitting', 'Submitting...')}
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  {t('citizen.submit', 'Submit Complaint')}
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default ReportComplaintPage
