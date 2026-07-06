const icons = { sun: '☀️', cloud: '☁️', rain: '🌧️', drizzle: '🌦️' }

export default function WaypointWeatherStrip({ waypoints }) {
  return (
    <div className="px-4 pt-3">
      {/* Title */}
      <div className="text-xs text-gray-400 mb-2 font-medium">Weather along the route</div>
      
      {/* Horizontal Scroll Wrapper */}
      <div className="flex gap-2 overflow-x-auto pb-2 flex-nowrap scrollbar-hide">
        {waypoints.map((wp, i) => (
          <div 
            key={i} 
            className={`
              min-w-[86px] shrink-0 text-center rounded-xl p-2 border transition-colors
              ${wp.rain 
                ? 'bg-[#fff0f0] border-[#f5c6c6]' 
                : 'bg-[#f9f9f9] border-[#eee]'}
            `}
          >
            {/* Label & Distance */}
            <div className={`text-[10px] ${wp.rain ? 'text-[#c0392b]' : 'text-gray-400'}`}>
              {wp.label} · {wp.km}km
            </div>

            {/* Weather Icon */}
            <div className="text-xl my-1">{icons[wp.icon]}</div>

            {/* Temperature */}
            <div className={`text-xs font-semibold ${wp.rain ? 'text-[#c0392b]' : 'text-[#1a1a2e]'}`}>
              {wp.temp}
            </div>

            {/* Description Condition */}
            <div className={`text-[10px] truncate ${wp.rain ? 'text-[#c0392b]' : 'text-gray-400'}`}>
              {wp.condition}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}