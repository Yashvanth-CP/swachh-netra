import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, Clock, FileText, ShieldCheck, Users } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import { getPublicMap, getPublicStats } from '../../api/publicApi'
import { FitBounds, createStatusPinIcon } from '../../components/MapHelpers'
import { StatSkeleton } from '../../components/Skeletons'
import StatCard from '../../components/StatCard'
import StatusBadge from '../../components/StatusBadge'
import { STATUS_ORDER, getCategoryLabel, getStatusMeta } from '../../utils/statusConfig'
import { BENGALURU_CENTER } from '../../utils/swapCoords'

function TransparencyPage() {
  const { t } = useTranslation()
  const [stats, setStats] = useState(null)
  const [pins, setPins] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([getPublicStats(), getPublicMap()])
      .then(([statsRes, mapRes]) => {
        if (!active) return
        setStats(statsRes)
        setPins(mapRes || [])
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const pinPoints = useMemo(
    () => pins.map((p) => [p.lat, p.lng]),
    [pins]
  )

  const processItems =
    t('transparency.processItems', { returnObjects: true }) || []

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F0FDF4] px-3 py-1 text-xs font-semibold text-[#15803D]">
          <ShieldCheck className="h-3.5 w-3.5" />
          SDG 16 • Open Municipal Record
        </span>
        <h1 className="mt-3 text-2xl font-bold text-[#1E293B] sm:text-3xl">
          {t('transparency.title', 'Citywide Transparency Portal')}
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          {t(
            'transparency.subtitle',
            'Live public record of waste collection grievances across Bengaluru wards.'
          )}
        </p>
      </div>

      {loading ? (
        <StatSkeleton count={4} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label={t('landing.stats.total', 'Total Reports')}
            value={stats?.total ?? 0}
            icon={FileText}
            tone="slate"
          />
          <StatCard
            label={t('landing.stats.resolved', 'Issues Resolved')}
            value={stats?.resolved ?? 0}
            icon={CheckCircle2}
            tone="green"
          />
          <StatCard
            label={t('landing.stats.avgHours', 'Avg. Resolution (hrs)')}
            value={stats?.avg_resolution_hours ?? 0}
            icon={Clock}
            tone="blue"
          />
          <StatCard
            label={t('landing.stats.activeCrews', 'Active Crews')}
            value={stats?.active_crews ?? 0}
            icon={Users}
            tone="amber"
          />
        </div>
      )}

      {/* Map Card */}
      <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#1E293B]">
              {t('transparency.mapTitle', 'Anonymous Citywide Complaint Map')}
            </h2>
            <p className="text-xs text-[#64748B]">
              {t(
                'transparency.mapHelp',
                'Pin colors reflect current status. Personal citizen details are hidden for privacy.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            {STATUS_ORDER.map((statusKey) => {
              const meta = getStatusMeta(statusKey)
              return (
                <span key={statusKey} className="inline-flex items-center gap-1.5 text-[#1E293B]">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: meta.pinColor }}
                  />
                  {t(`status.${statusKey}`, meta.label)}
                </span>
              )
            })}
          </div>
        </div>

        <div className="h-[420px] w-full overflow-hidden rounded-lg border border-[#E2E8F0]">
          <MapContainer
            center={BENGALURU_CENTER}
            zoom={12}
            className="h-full w-full"
            scrollWheelZoom
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <FitBounds points={pinPoints} />
            {pins.map((pin, idx) => (
              <Marker
                key={`${pin.lat}-${pin.lng}-${idx}`}
                position={[pin.lat, pin.lng]}
                icon={createStatusPinIcon(pin.status)}
              >
                <Popup>
                  <div className="space-y-1.5 text-xs">
                    <StatusBadge status={pin.status} />
                    <p className="font-medium text-[#1E293B]">
                      {t(`category.${pin.category}`, getCategoryLabel(pin.category))}
                    </p>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>

      {/* How complaints are handled */}
      <div className="rounded-lg border border-[#E2E8F0] bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-[#1E293B]">
          {t('transparency.processTitle', 'How Complaints Are Handled (SDG 16)')}
        </h2>
        <ul className="mt-4 space-y-2.5 text-sm text-[#64748B]">
          {processItems.map((line, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default TransparencyPage
