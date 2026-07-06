import { useState } from 'react'
import { fetchRoute, sampleWaypoints, aggregateWeather } from '../services/route'
import { fetchWeatherForPoints } from '../services/weather'

export function useRouteDirections() {
  const [route,     setRoute]     = useState(null)
  const [routeInfo, setRouteInfo] = useState(null)
  const [waypoints, setWaypoints] = useState([])
  const [summary,   setSummary]   = useState(null)
  const [loading,   setLoading]   = useState(false)
  const [error,     setError]     = useState(null)

  const fetchRouteData = async ({ origin, destination }) => {
    setLoading(true)
    setError(null)
    setRoute(null)
    setRouteInfo(null)
    setWaypoints([])
    setSummary(null)

    try {
      // 1. Get route polyline
      const routeData = await fetchRoute(origin, destination)

      setRoute({
        polyline:      routeData.polyline,
        startLocation: routeData.startLocation,
        endLocation:   routeData.endLocation,
      })
      setRouteInfo({
        distance: routeData.distanceStr,
        duration: routeData.durationStr,
      })

      // 2. Sample 1 point per 5 km
      const coords = sampleWaypoints(routeData.polyline, routeData.distanceKm)

      // 3. Fetch weather at all points in parallel
      const weatherPoints = await fetchWeatherForPoints(coords)
      setWaypoints(weatherPoints)

      // 4. Aggregate into summary
      setSummary(aggregateWeather(weatherPoints))

    } catch (err) {
      setError(err.message)
      console.error('Route error:', err)
    } finally {
      setLoading(false)
    }
  }

  const clearRoute = () => {
    setRoute(null)
    setRouteInfo(null)
    setWaypoints([])
    setSummary(null)
    setError(null)
  }

  return {
    route, routeInfo, waypoints, summary,
    loading, error,
    fetchRoute: fetchRouteData,
    clearRoute,
  }
}