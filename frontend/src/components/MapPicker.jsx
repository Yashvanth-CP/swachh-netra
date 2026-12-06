import { useState } from 'react'
import { LocateFixed, MapPin } from 'lucide-react'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet'
import { BENGALURU_CENTER } from '../utils/swapCoords'
import { RecenterOnPoint, createPickerPinIcon } from './MapHelpers'

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

function MapPicker({ lat, lng, address, loadingAddress, onChange }) {
  const { t } = useTranslation()
  const [locating, setLocating] = useState(false)
  const position = [lat || BENGALURU_CENTER[0], lng || BENGALURU_CENTER[1]]
  const markerIcon = createPickerPinIcon()

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser')
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false)
        onChange(
          Number(pos.coords.latitude.toFixed(6)),
          Number(pos.coords.longitude.toFixed(6))
        )
      },
      () => {
        setLocating(false)
        toast.error('Could not access GPS location. You can click the map instead.')
      },
      { enableHighAccuracy: true, timeout: 8000 }
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-[#64748B]">
          {t('citizen.mapHint', 'Click on the map or drag the pin to adjust the exact spot.')}
        </p>
        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={locating}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#15803D] transition duration-150 hover:bg-[#F0FDF4] disabled:opacity-60"
        >
          <LocateFixed className="h-4 w-4" />
          {locating
            ? t('citizen.locating', 'Detecting location...')
            : t('citizen.useMyLocation', 'Use my current location')}
        </button>
      </div>

      <div className="h-72 w-full overflow-hidden rounded-lg border border-[#E2E8F0] shadow-sm sm:h-80">
        <MapContainer
          center={position}
          zoom={14}
          className="h-full w-full"
          scrollWheelZoom
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onPick={onChange} />
          <RecenterOnPoint position={position} />
          <Marker
            position={position}
            draggable
            icon={markerIcon}
            eventHandlers={{
              dragend(e) {
                const { lat: newLat, lng: newLng } = e.target.getLatLng()
                onChange(Number(newLat.toFixed(6)), Number(newLng.toFixed(6)))
              },
            }}
          />
        </MapContainer>
      </div>

      <div className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 text-xs">
        <div className="flex items-start gap-2">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
          <div>
            <span className="font-semibold text-[#1E293B]">
              {t('citizen.detectedAddress', 'Detected Address')}:{' '}
            </span>
            <span className="text-[#64748B]">
              {loadingAddress
                ? 'Resolving address...'
                : address || `${position[0].toFixed(4)}, ${position[1].toFixed(4)}`}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MapPicker
