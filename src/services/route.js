const GOOGLE_KEY = import.meta.env.VITE_GOOGLE_MAPS_KEY

// ── Fetch route from Google Routes API ───────────────────────────────────────

export async function fetchRoute(origin, destination) {
  const res = await fetch(
    'https://routes.googleapis.com/directions/v2:computeRoutes',
    {
      method: 'POST',
      headers: {
        'Content-Type':     'application/json',
        'X-Goog-Api-Key':   GOOGLE_KEY,
        'X-Goog-FieldMask': [
          'routes.distanceMeters',
          'routes.duration',
          'routes.polyline.encodedPolyline',
          'routes.legs.startLocation',
          'routes.legs.endLocation',
        ].join(','),
      },
      body: JSON.stringify({
        origin: {
          location: { latLng: { latitude: origin.lat, longitude: origin.lng } },
        },
        destination: { address: destination },
        travelMode:        'DRIVE',
        routingPreference: 'TRAFFIC_AWARE',
      }),
    }
  )

  const data = await res.json()
  if (!res.ok || !data.routes?.length) {
    throw new Error(data.error?.message || 'No route found')
  }

  const r        = data.routes[0]
  const polyline = decodePolyline(r.polyline.encodedPolyline)

  return {
    polyline,
    distanceKm:  parseFloat((r.distanceMeters / 1000).toFixed(1)),
    distanceStr: formatDistance(r.distanceMeters),
    durationStr: formatDuration(r.duration),
    startLocation: polyline[0],
    endLocation:   polyline[polyline.length - 1],
  }
}

// ── Sample 1 waypoint per 5 km ───────────────────────────────────────────────
// 40km → 8pts, 30km → 6pts, 20km → 4pts, 10km → 2pts

export function sampleWaypoints(polyline, distanceKm) {
  const count = Math.min(12, Math.max(2, Math.floor(distanceKm / 5)))
  const step  = Math.floor(polyline.length / (count + 1))
  const points = []

  for (let i = 1; i <= count; i++) {
    const idx = Math.min(i * step, polyline.length - 1)
    points.push({ lat: polyline[idx].lat, lng: polyline[idx].lng })
  }

  points.unshift({ lat: polyline[0].lat,                   lng: polyline[0].lng })
  points.push(   { lat: polyline[polyline.length - 1].lat, lng: polyline[polyline.length - 1].lng })

  return points
}

// ── Aggregate weather into summary ───────────────────────────────────────────

export function aggregateWeather(weatherPoints) {
  if (!weatherPoints.length) return null

  const temps       = weatherPoints.map(p => p.temp)
  const avgTemp     = Math.round(temps.reduce((a, b) => a + b, 0) / temps.length)
  const rainyPoints = weatherPoints.filter(p => p.rain)
  const hasRain     = rainyPoints.length > 0

  return {
    avgTemp:   `${avgTemp}°C`,
    minTemp:   `${Math.min(...temps)}°C`,
    maxTemp:   `${Math.max(...temps)}°C`,
    rainRisk:  calcRainRisk(rainyPoints.length, weatherPoints.length),
    hasRain,
    alert:     buildAlert(hasRain, rainyPoints, weatherPoints),
    departure: buildDeparture(hasRain, rainyPoints, weatherPoints),
  }
}

function calcRainRisk(rainy, total) {
  if (rainy === 0)            return 'None'
  if (rainy / total <= 0.25) return 'Low'
  if (rainy / total <= 0.5)  return 'Medium'
  if (rainy / total <= 0.75) return 'High'
  return 'Very High'
}

function buildAlert(hasRain, rainyPoints, allPoints) {
  if (!hasRain) return {
    type:    'clear',
    title:   'Route looks clear!',
    message: 'No rain detected anywhere along your route.',
  }
  const names    = rainyPoints.map(p => p.name).join(' and ')
  const fraction = rainyPoints.length === allPoints.length
    ? 'your entire route'
    : `${rainyPoints.length} of ${allPoints.length} checkpoints`
  return {
    type:    rainyPoints.length / allPoints.length > 0.5 ? 'danger' : 'warning',
    title:   'Rain detected on route',
    message: `Rain expected at ${names} — affecting ${fraction}.`,
  }
}

function buildDeparture(hasRain, rainyPoints, allPoints) {
  if (!hasRain) return {
    type:    'go',
    message: 'Good time to ride — conditions are clear along the entire route.',
  }
  if (rainyPoints.length / allPoints.length > 0.6) return {
    type:    'wait',
    message: 'Heavy rain across most of the route. Consider waiting or carrying rain gear.',
  }
  return {
    type:    'caution',
    message: 'Patchy rain on route. Carry a raincoat — conditions may clear shortly.',
  }
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatDistance(meters) {
  return meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${meters} m`
}

function formatDuration(str) {
  const secs = parseInt((str || '0s').replace('s', ''), 10)
  const h = Math.floor(secs / 3600)
  const m = Math.floor((secs % 3600) / 60)
  return h > 0 ? `${h}h ${m}m` : `${m} min`
}

function decodePolyline(encoded) {
  const pts = []
  let i = 0, lat = 0, lng = 0
  while (i < encoded.length) {
    let shift = 0, result = 0, byte
    do { byte = encoded.charCodeAt(i++) - 63; result |= (byte & 0x1f) << shift; shift += 5 } while (byte >= 0x20)
    lat += result & 1 ? ~(result >> 1) : result >> 1
    shift = 0; result = 0
    do { byte = encoded.charCodeAt(i++) - 63; result |= (byte & 0x1f) << shift; shift += 5 } while (byte >= 0x20)
    lng += result & 1 ? ~(result >> 1) : result >> 1
    pts.push({ lat: lat / 1e5, lng: lng / 1e5 })
  }
  return pts
}