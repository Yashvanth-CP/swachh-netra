import { useEffect } from 'react'
import L from 'leaflet'
import { useMap } from 'react-leaflet'
import { getStatusMeta } from '../utils/statusConfig'

/**
 * Custom divIcon avoids Vite default Leaflet marker image 404 issues
 * while rendering crisp status-colored pins with optional overdue red ring.
 */
export function createStatusPinIcon(status, isOverdue = false) {
  const meta = getStatusMeta(status)
  const ring = isOverdue ? 'box-shadow: 0 0 0 4px rgba(185,28,28,0.38); border: 2px solid #B91C1C;' : 'border: 2px solid #FFFFFF; box-shadow: 0 1px 4px rgba(15,23,42,0.35);'
  return L.divIcon({
    className: 'swachh-pin-icon',
    html: `<span style="display:block;width:16px;height:16px;border-radius:9999px;background:${meta.pinColor};${ring}"></span>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -10],
  })
}

export function createPickerPinIcon() {
  return L.divIcon({
    className: 'swachh-picker-pin',
    html: `<span style="display:flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:9999px;background:#15803D;border:3px solid #FFFFFF;box-shadow:0 2px 6px rgba(15,23,42,0.4);"></span>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  })
}

export function FitBounds({ points = [] }) {
  const map = useMap()

  useEffect(() => {
    if (!points || points.length === 0) return
    if (points.length === 1) {
      map.setView(points[0], 14)
      return
    }
    const bounds = L.latLngBounds(points)
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [32, 32], maxZoom: 15 })
    }
  }, [map, points])

  return null
}

export function RecenterOnPoint({ position }) {
  const map = useMap()

  useEffect(() => {
    if (position && position.length === 2) {
      map.setView(position, Math.max(map.getZoom(), 14))
    }
  }, [map, position])

  return null
}
