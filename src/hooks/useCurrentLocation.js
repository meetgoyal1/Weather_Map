import { useState } from 'react'

export function useCurrentLocation() {
  const [location, setLocation] = useState(null)
  const [error,    setError]    = useState(null)
  const [status,   setStatus]   = useState('idle') // idle | asking | granted | denied

  const ask = () => {
    if (!navigator.geolocation) {
      setError('Geolocation not supported by your browser')
      setStatus('denied')
      return
    }

    setStatus('asking')

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setStatus('granted')
      },
      (err) => {
        setError(err.message)
        setStatus('denied')
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  return { location, error, status, ask }
}