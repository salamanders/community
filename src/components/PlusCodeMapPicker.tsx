import L from 'leaflet'
import { useEffect, useRef, useState } from 'react'
import { APP_CONFIG } from '../config'
import {
  decodeCellBounds,
  encodeCell8,
  getNeighborGrid,
  isValidCell8,
} from '../lib/plusCodes'

interface PlusCodeMapPickerProps {
  value: string
  onChange: (cell8: string) => void
}

export function PlusCodeMapPicker({ value, onChange }: PlusCodeMapPickerProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const gridLayerRef = useRef<L.LayerGroup | null>(null)

  const [error, setError] = useState<string | null>(null)
  const [locating, setLocating] = useState(false)

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return

    const initialBounds = isValidCell8(value)
      ? decodeCellBounds(value)
      : {
          centerLat: APP_CONFIG.defaultCenter.lat,
          centerLng: APP_CONFIG.defaultCenter.lng,
        }

    const map = L.map(mapContainerRef.current, {
      center: [initialBounds.centerLat, initialBounds.centerLng],
      zoom: 14,
      zoomControl: true,
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map)

    const gridLayer = L.layerGroup().addTo(map)

    map.on('click', (e: L.LeafletMouseEvent) => {
      setError(null)
      onChange(encodeCell8(e.latlng.lat, e.latlng.lng))
    })

    mapRef.current = map
    gridLayerRef.current = gridLayer

    return () => {
      map.remove()
      mapRef.current = null
      gridLayerRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const map = mapRef.current
    const layer = gridLayerRef.current
    if (!map || !layer || !isValidCell8(value)) return

    layer.clearLayers()

    for (const cell of getNeighborGrid(value, 1)) {
      const b = decodeCellBounds(cell)
      const isCenter = cell === value
      L.rectangle(
        [
          [b.south, b.west],
          [b.north, b.east],
        ],
        isCenter
          ? {
              color: '#2D4534',
              weight: 2.5,
              fillColor: '#3D5A45',
              fillOpacity: 0.28,
            }
          : {
              color: '#C2674A',
              weight: 1.25,
              dashArray: '4 4',
              fillColor: '#C2674A',
              fillOpacity: 0.08,
            },
      ).addTo(layer)
    }

    const center = decodeCellBounds(value)
    map.panTo([center.centerLat, center.centerLng], { animate: true })
  }, [value])

  function handleLocateMe() {
    if (!navigator.geolocation) {
      setError('Location is not available. Click the map instead.')
      return
    }
    setLocating(true)
    setError(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange(encodeCell8(pos.coords.latitude, pos.coords.longitude))
        setLocating(false)
      },
      () => {
        setError('Could not get location. Click your neighborhood on the map.')
        setLocating(false)
      },
      { enableHighAccuracy: false, timeout: 10000 },
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          id="btn-use-my-location"
          type="button"
          onClick={handleLocateMe}
          disabled={locating}
          className="rounded-xl bg-sage-soft hover:bg-sage/20 text-sage-dark font-medium px-3.5 py-2 text-sm transition-colors cursor-pointer disabled:opacity-60"
        >
          {locating ? 'Finding area…' : 'Find my area automatically'}
        </button>
        <span className="text-xs text-walnut-muted">
          Or click your neighborhood on the map.
        </span>
      </div>

      {error && <p className="text-xs text-terracotta-dark">{error}</p>}

      <div className="rounded-2xl overflow-hidden border border-border-warm">
        <div ref={mapContainerRef} className="w-full h-64 sm:h-72" />
      </div>
    </div>
  )
}
