import { useEffect, useRef } from 'react'
import { GoogleMap, useJsApiLoader, OverlayView } from '@react-google-maps/api'
import WeatherMarker from './WeatherMarker'
import ForecastStrip from './ForecastStrip'
import { OverlayViewF } from '@react-google-maps/api';

const LIBRARIES = ['places', 'geometry']

const MAP_STYLES = [
  { featureType: 'poi',           elementType: 'labels',   stylers: [{ visibility: 'off' }] },
  { featureType: 'transit',       elementType: 'labels',   stylers: [{ visibility: 'off' }] },
  { featureType: 'road',          elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#f5f5f5' }] },
  { featureType: 'road.highway',  elementType: 'geometry', stylers: [{ color: '#e8e8e8' }] },
  { featureType: 'water',         elementType: 'geometry', stylers: [{ color: '#c9e8f5' }] },
  { featureType: 'landscape',     elementType: 'geometry', stylers: [{ color: '#f0f4f8' }] },
]

const DARK_MAP_STYLES = [
  { featureType: 'all', elementType: 'labels.text.fill', stylers: [{ color: '#9ca3af' }] },
  { featureType: 'all', elementType: 'labels.text.stroke', stylers: [{ color: '#111827' }] },
  { featureType: 'landscape', elementType: 'geometry', stylers: [{ color: '#0f172a' }] },
  { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#1e293b' }] },
  { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', elementType: 'geometry', stylers: [{ color: '#1e293b' }] },
  { featureType: 'transit', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1e293b' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#334155' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#020617' }] }
]

function RoutePinMarker({ position, label, color }) {
  return (
    <OverlayView position={position} mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}>
      <div className="-translate-x-1/2 -translate-y-full flex flex-col items-center pointer-events-none">
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[12px] font-bold shadow-lg border-2 border-white"
          style={{ background: color }}
        >
          {label}
        </div>
        <div className="w-0.5 h-2.5 mt-0.5" style={{ background: color }} />
        <div className="w-2 h-2 rounded-full border-2 border-white shadow" style={{ background: color }} />
      </div>
    </OverlayView>
  )
}

function UserLocationMarker({ position }) {
  return (
    <OverlayViewF 
      position={position} 
      mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
    >
      <div 
        style={{ transform: 'translate(-50%, -50%)' }} 
        className="relative flex items-center justify-center pointer-events-none"
      >
        <div className="absolute w-8 h-8 bg-blue-500 rounded-full opacity-35 animate-ping" />
        
        {/* Red inner dot with white border */}
        <div className="relative w-4 h-4 bg-blue-600 rounded-full border-2 border-white shadow-lg shadow-red-500/50" />
      </div>
    </OverlayViewF>
  )
}



export default function MapView({
  userLocation,
  route,
  nearbyPoints,
  nearbyLoading,
  routeWaypoints,
  onMapLoaded,
  darkMode,
}) {
  const mapRef = useRef(null)
  const polylineInstanceRef = useRef(null)

  const routeVersion = route
    ? `${route.startLocation?.lat?.toFixed(4)}-${route.endLocation?.lat?.toFixed(4)}-${route.polyline?.length}`
    : 'none'

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_KEY || '',
    libraries: LIBRARIES,
  })

  useEffect(() => {
    if (!mapRef.current) return

    // ALWAYS wipe out the old line from the map canvas first
    if (polylineInstanceRef.current) {
      polylineInstanceRef.current.setMap(null)
      polylineInstanceRef.current = null
    }

    if (route?.polyline?.length) {
      // Draw the line directly to the Google Map instance
      polylineInstanceRef.current = new window.google.maps.Polyline({
        path: route.polyline,
        strokeColor:   '#1d4ed8',
        strokeWeight:  5,
        strokeOpacity: 0.85,
        map: mapRef.current // Attaches it directly
      })

      const bounds = new window.google.maps.LatLngBounds()
      route.polyline.forEach(pt => bounds.extend(pt))
      mapRef.current.fitBounds(bounds, { top: 160, bottom: 120, left: 40, right: 40 })
    } else if (!route && userLocation) {
      mapRef.current.panTo(userLocation)
      mapRef.current.setZoom(13)
    }
  }, [route, userLocation])

  const hasRoute      = !!route
  const displayPoints = hasRoute ? routeWaypoints : (nearbyPoints ?? [])
  const stripLabel    = hasRoute
    ? 'Weather along your route'
    : 'Nearby weather — 2 km radius'

  const center = userLocation ?? { lat: 28.5672, lng: 77.2100 }

  if (loadError) return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-gray-100 gap-2">
      <p className="text-red-500 font-medium">Map failed to load</p>
      <p className="text-[13px] text-gray-400">Check your API key in .env</p>
    </div>
  )

  if (!isLoaded) return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 gap-3">
      <div className="w-8 h-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
      <p className="text-[13px] text-gray-400">Loading map…</p>
    </div>
  )

  return (
    <div className="relative w-full h-full">
      <GoogleMap
        mapContainerClassName="w-full h-full"
        center={center}
        zoom={13}
        onLoad={map => { mapRef.current = map; onMapLoaded?.() }}
        options={{
          disableDefaultUI: true,
          zoomControl:      false,
          gestureHandling:  'greedy',
          styles:           darkMode ? DARK_MAP_STYLES : MAP_STYLES,
          clickableIcons:   false,
        }}
      >
        {/* Route polyline is rendered directly on the map instance via native Polyline in the useEffect */}

        {/* A / B pins */}
        {route?.startLocation && (
          <RoutePinMarker key={`a-${routeVersion}`} position={route.startLocation} label="A" color="#1d4ed8" />
        )}
        {route?.endLocation && (
          <RoutePinMarker key={`b-${routeVersion}`} position={route.endLocation}   label="B" color="#dc2626" />
        )}

        {/* User Location Marker */}
        {userLocation && (
          <UserLocationMarker position={userLocation} />
        )}

        {/* Weather markers */}
        {displayPoints.map((pt, i) => (
          <WeatherMarker
            key={`${hasRoute ? 'route' : 'nearby'}-${i}-${routeVersion}`}
            position={{ lat: pt.lat, lng: pt.lng }}
            temp={pt.temp}
            condition={pt.condition}
            icon={pt.icon}
            isRain={pt.rain}
          />
        ))}
      </GoogleMap>

      {/* Zoom controls */}
      <div className="absolute bottom-36 right-4 z-10 flex flex-col bg-white dark:bg-slate-900 rounded-xl shadow-lg overflow-hidden border border-gray-100 dark:border-slate-800 transition-colors">
        <button
          onClick={() => mapRef.current?.setZoom((mapRef.current.getZoom() || 13) + 1)}
          className="w-10 h-10 flex items-center justify-center text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 border-b border-gray-100 dark:border-slate-800 text-xl font-light transition-colors cursor-pointer"
          aria-label="Zoom in"
        >+</button>
        <button
          onClick={() => mapRef.current?.setZoom((mapRef.current.getZoom() || 13) - 1)}
          className="w-10 h-10 flex items-center justify-center text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 text-xl font-light transition-colors cursor-pointer"
          aria-label="Zoom out"
        >−</button>
      </div>

      {/* Re-centre button */}
      <button
        onClick={() => {
          if (!userLocation || !mapRef.current) return
          mapRef.current.panTo(userLocation)
          mapRef.current.setZoom(13)
        }}
        className="absolute bottom-[148px] right-4 z-10 w-10 h-10 bg-white dark:bg-slate-900 rounded-full shadow-lg border border-gray-100 dark:border-slate-800 flex items-center justify-center text-blue-500 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        aria-label="Centre on my location"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3A8.994 8.994 0 0013 3.06V1h-2v2.06A8.994 8.994 0 003.06 11H1v2h2.06A8.994 8.994 0 0011 20.94V23h2v-2.06A8.994 8.994 0 0020.94 13H23v-2h-2.06z" />
        </svg>
      </button>

      {/* Bottom weather strip */}
      {!hasRoute && (
        <ForecastStrip
          points={displayPoints}
          label={stripLabel}
          loading={nearbyLoading}
        />
      )}
    </div>
  )
}