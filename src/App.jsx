import { useState, useEffect } from 'react'
import { useCurrentLocation }  from './hooks/useCurrentLocation'
import { useRouteDirections }  from './hooks/useRouteDirections'
import { useNearbyWeather }    from './hooks/useNearbyWeather'
import LocationPermission      from './components/LocationPermission'
import SearchBar               from './components/SearchBar'
import MapView                 from './components/MapView'
import AlertBanner             from './components/AlertBanner'
import ForecastStrip           from './components/ForecastStrip'

export default function App() {
  const { location, ask }                                                         = useCurrentLocation()
  const { route, routeInfo, waypoints, summary, loading, fetchRoute, clearRoute } = useRouteDirections()
  const { points: nearbyPoints, loading: nearbyLoading }                          = useNearbyWeather(location)
  const [showPermission, setShowPermission]                                       = useState(true)
  const [mapReady, setMapReady]                                                   = useState(false)
  const [darkMode, setDarkMode] = useState(() => {
    return document.documentElement.classList.contains('dark') ||
      localStorage.getItem('theme') === 'dark' ||
      (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)
  })

  // Apply dark mode theme class to html root element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }, [darkMode])

  const handleAllow = () => { setShowPermission(false); ask() }
  const handleDeny  = () => { setShowPermission(false) }

  const handleSearch = ({ origin, destination }) => {
    clearRoute()
    fetchRoute({ origin, destination })
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors duration-300">

      <MapView
        userLocation={location}
        route={route}
        nearbyPoints={nearbyPoints}
        nearbyLoading={nearbyLoading}
        routeWaypoints={waypoints}
        onMapLoaded={() => setMapReady(true)}
        darkMode={darkMode}
      />

      {/* Floating Dark Mode Toggle */}
      <button
        onClick={() => setDarkMode(!darkMode)}
        className="absolute top-4 right-4 z-20 w-11 h-11 rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-gray-100 dark:border-slate-800 flex items-center justify-center text-gray-600 dark:text-amber-400 hover:bg-gray-50 dark:hover:bg-slate-800 active:scale-95 transition-all cursor-pointer"
        aria-label="Toggle dark mode"
      >
        {darkMode ? (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m12.728 12.728l.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
          </svg>
        ) : (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
        )}
      </button>

      {mapReady && (
        <div className="absolute top-4 left-4 right-20 md:right-auto md:w-[380px] max-h-[calc(100vh-2rem)] overflow-y-auto z-10 flex flex-col gap-3 pointer-events-none pr-1 select-none scrollbar-none">
          <div className="pointer-events-auto">
            <SearchBar
              currentLocation={location}
              onSearch={handleSearch}
              onClear={clearRoute}
              routeInfo={routeInfo}
              isLoading={loading}
            />
          </div>

          {summary && (
            <div className="pointer-events-auto">
              <AlertBanner summary={summary} onClose={clearRoute} />
            </div>
          )}

          {route && waypoints.length > 0 && (
            <div className="pointer-events-auto">
              <ForecastStrip
                points={waypoints}
                label="Weather along your route"
                loading={loading}
                inline={true}
              />
            </div>
          )}
        </div>
      )}

      {showPermission && (
        <LocationPermission onAllow={handleAllow} onDeny={handleDeny} />
      )}

    </div>
  )
}