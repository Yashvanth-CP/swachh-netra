import { useEffect, useMemo, useState } from 'react'
import { Layers } from 'lucide-react'
import { CircleMarker, MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import { useNavigate } from 'react-router-dom'
import { getAdminMap, getHotspots } from '../../api/admin'
import { FitBounds, createStatusPinIcon } from '../../components/MapHelpers'
import StatusBadge from '../../components/StatusBadge'
import { formatDate } from '../../utils/formatDate'
import {
  CATEGORY_KEYS,
  STATUS_ORDER,
  getCategoryLabel,
  getStatusMeta,
} from '../../utils/statusConfig'
import { BENGALURU_CENTER } from '../../utils/swapCoords'

function AdminMapPage() {
  const navigate = useNavigate()
  const [statusFilter, setStatusFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [showHotspots, setShowHotspots] = useState(false)

  const [pins, setPins] = useState([])
  const [hotspots, setHotspots] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)
    Promise.all([
      getAdminMap({ status: statusFilter, category: categoryFilter }),
      getHotspots(),
    ])
      .then(([mapPins, hotspotList]) => {
        if (!active) return
        setPins(mapPins || [])
        setHotspots(hotspotList || [])
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [statusFilter, categoryFilter])

  const points = useMemo(() => pins.map((p) => [p.lat, p.lng]), [pins])

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#1E293B]">
            Citywide Grievance Map
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            {loading ? 'Loading map markers...' : `${pins.length} complaints plotted`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowHotspots((prev) => !prev)}
          className={`inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-semibold transition duration-150 ${
            showHotspots
              ? 'border-[#15803D] bg-[#15803D] text-white'
              : 'border-[#E2E8F0] bg-white text-[#1E293B] hover:bg-[#F8FAFC]'
          }`}
        >
          <Layers className="h-4 w-4" />
          {showHotspots ? 'Hide Hotspot Circles' : 'Show Hotspot Circles'}
        </button>
      </div>

      {/* Filter chips & Legend */}
      <div className="space-y-3 rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#64748B]">Status:</span>
          <button
            type="button"
            onClick={() => setStatusFilter('')}
            className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
              statusFilter === ''
                ? 'border-[#15803D] bg-[#F0FDF4] text-[#15803D]'
                : 'border-[#E2E8F0] bg-white text-[#64748B]'
            }`}
          >
            All
          </button>
          {STATUS_ORDER.map((s) => {
            const meta = getStatusMeta(s)
            return (
              <button
                key={s}
                type="button"
                onClick={() => setStatusFilter(s === statusFilter ? '' : s)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                  statusFilter === s
                    ? 'border-[#15803D] bg-[#F0FDF4] text-[#15803D]'
                    : 'border-[#E2E8F0] bg-white text-[#64748B]'
                }`}
              >
                {meta.label}
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#64748B]">Category:</span>
            <button
              type="button"
              onClick={() => setCategoryFilter('')}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                categoryFilter === ''
                  ? 'border-[#15803D] bg-[#F0FDF4] text-[#15803D]'
                  : 'border-[#E2E8F0] bg-white text-[#64748B]'
              }`}
            >
              All
            </button>
            {CATEGORY_KEYS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat === categoryFilter ? '' : cat)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                  categoryFilter === cat
                    ? 'border-[#15803D] bg-[#F0FDF4] text-[#15803D]'
                    : 'border-[#E2E8F0] bg-white text-[#64748B]'
                }`}
              >
                {getCategoryLabel(cat)}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
            {STATUS_ORDER.map((s) => {
              const meta = getStatusMeta(s)
              return (
                <span key={s} className="inline-flex items-center gap-1">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: meta.pinColor }}
                  />
                  {meta.label}
                </span>
              )
            })}
            <span className="inline-flex items-center gap-1 font-medium text-[#B91C1C]">
              <span className="h-2.5 w-2.5 rounded-full border-2 border-[#B91C1C] bg-white" />
              Overdue Ring
            </span>
          </div>
        </div>
      </div>

      {/* Full-height Map */}
      <div className="h-[calc(100vh-19rem)] min-h-[460px] w-full overflow-hidden rounded-lg border border-[#E2E8F0] bg-white shadow-sm">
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
          <FitBounds points={points} />

          {showHotspots &&
            hotspots.map((h, idx) => (
              <CircleMarker
                key={`hs-${idx}`}
                center={[h.lat, h.lng]}
                radius={Math.min(36, Math.max(12, h.count * 1.4))}
                pathOptions={{
                  color: '#DC2626',
                  fillColor: '#DC2626',
                  fillOpacity: 0.2,
                  weight: 1.5,
                }}
              >
                <Popup>
                  <div className="text-xs">
                    <p className="font-semibold text-[#1E293B]">
                      Hotspot Cluster
                    </p>
                    <p className="text-[#64748B]">{h.count} total complaints</p>
                  </div>
                </Popup>
              </CircleMarker>
            ))}

          {pins.map((pin) => (
            <Marker
              key={pin.id}
              position={[pin.lat, pin.lng]}
              icon={createStatusPinIcon(pin.status, pin.is_overdue)}
            >
              <Popup>
                <div className="w-52 space-y-2 text-xs">
                  {pin.photo && (
                    <img
                      src={pin.photo}
                      alt={pin.title}
                      className="h-24 w-full rounded object-cover"
                    />
                  )}
                  <StatusBadge status={pin.status} isOverdue={pin.is_overdue} />
                  <p className="font-semibold text-[#1E293B]">{pin.title}</p>
                  <p className="text-[11px] text-[#64748B]">
                    {formatDate(pin.created_at)}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate(`/admin/complaints?highlight=${pin.id}`)}
                    className="w-full rounded-md bg-[#15803D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#166534]"
                  >
                    View details
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  )
}

export default AdminMapPage
