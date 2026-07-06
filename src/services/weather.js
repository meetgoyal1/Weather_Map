const OWM_KEY = import.meta.env.VITE_OWM_KEY

export function owmIdToIcon(id) {
  if (id >= 200 && id < 300) return 'storm'
  if (id >= 300 && id < 400) return 'drizzle'
  if (id >= 500 && id < 600) return 'rain'
  if (id >= 600 && id < 700) return 'snow'
  if (id >= 700 && id < 800) return 'fog'
  if (id === 800)             return 'sun'
  if (id >  800)              return 'cloud'
  return 'cloud'
}

export function isRaining(id) {
  return id >= 200 && id < 600
}
export async function fetchWeatherAt(lat, lng, defaultName) {
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${OWM_KEY}&units=metric`
  )
  if (!res.ok) throw new Error(`Weather API error: ${res.status}`)
  const data = await res.json()

  const id = data.weather[0].id
  const cityName = data.name || `${lat.toFixed(3)},${lng.toFixed(3)}`
  const displayName = defaultName ? `${defaultName} (${cityName})` : cityName

  return {
    lat,
    lng,
    name:      displayName,
    temp:      Math.round(data.main.temp),
    tempStr:   `${Math.round(data.main.temp)}°C`,
    feelsLike: Math.round(data.main.feels_like),
    condition: capitalise(data.weather[0].description),
    icon:      owmIdToIcon(id),
    rain:      isRaining(id),
    humidity:  data.main.humidity,
    windKph:   Math.round(data.wind.speed * 3.6),
  }
}

export async function fetchWeatherForPoints(points) {
  return Promise.all(points.map(pt => fetchWeatherAt(pt.lat, pt.lng, pt.name)))
}

export function getNearbyPoints(center, radiusKm = 2) {
  const latOff = radiusKm / 111
  const lngOff = radiusKm / (111 * Math.cos(center.lat * Math.PI / 180))
  
  // 5 locations distributed symmetrically around the 2km radius circle
  const angles = [
    { rad: Math.PI / 2,        name: 'North' },     // 90 deg
    { rad: 18 * Math.PI / 180,  name: 'East' },      // 18 deg
    { rad: -54 * Math.PI / 180, name: 'Southeast' }, // -54 deg
    { rad: 234 * Math.PI / 180, name: 'Southwest' }, // 234 deg
    { rad: 162 * Math.PI / 180, name: 'West' }       // 162 deg
  ]

  return angles.map(d => ({
    lat: center.lat + latOff * Math.sin(d.rad),
    lng: center.lng + lngOff * Math.cos(d.rad),
    name: d.name
  }))
}

function capitalise(str) {
  return str.replace(/\b\w/g, c => c.toUpperCase())
}