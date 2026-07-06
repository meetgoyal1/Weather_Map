import { useState, useEffect } from 'react'
import { fetchWeatherForPoints, getNearbyPoints } from '../services/weather'

export function useNearbyWeather(location) {
  const [points,  setPoints]  = useState([])
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)

  useEffect(() => {
    if (!location?.lat || !location?.lng) return

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const nearby  = getNearbyPoints(location, 2)
        const results = await fetchWeatherForPoints(nearby)
        setPoints(results)
      } catch (e) {
        setError(e.message)
        console.error('Nearby weather error:', e)
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [location?.lat, location?.lng])

  return { points, loading, error }
}