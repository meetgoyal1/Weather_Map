const iconMap = {
  sun:     '☀️',
  cloud:   '☁️',
  rain:    '🌧️',
  drizzle: '🌦️',
  storm:   '⛈️',
  fog:     '🌫️',
  snow:    '❄️',
}

export default function ForecastStrip({ points, label, loading, inline = false }) {
  return (
    <div className={inline
      ? "bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl p-4 shadow-lg shrink-0 text-gray-800 dark:text-slate-100 transition-colors"
      : "absolute bottom-4 left-4 right-20 md:right-auto md:w-[380px] z-10 bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl px-4 pt-3 pb-4 shadow-xl select-none text-gray-800 dark:text-slate-100 transition-colors"
    }>

      <p className="text-[11px] font-medium text-gray-400 dark:text-slate-500 uppercase tracking-wide mb-2">
        {label ?? 'Nearby weather'}
      </p>

      {/* Loading shimmer */}
      {loading && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="flex-shrink-0 min-w-[76px] h-[80px] rounded-xl bg-gray-100 dark:bg-slate-800 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Weather cards */}
      {!loading && points.length > 0 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {points.map((pt, i) => (
            <div
              key={i}
              className={`flex-shrink-0 min-w-[76px] rounded-xl px-2.5 py-2 text-center border transition-colors
                ${pt.rain 
                  ? 'bg-red-50 dark:bg-red-950/30 border-red-100 dark:border-red-900/50' 
                  : 'bg-gray-50 dark:bg-slate-800/50 border-gray-100 dark:border-slate-800'}`}
            >
              <p className={`text-[10px] font-medium truncate mb-1 
                ${pt.rain ? 'text-red-400 dark:text-red-300' : 'text-gray-400 dark:text-slate-400'}`}>
                {pt.name}
              </p>
              <span className={`text-[18px] leading-none inline-block ${
                ['cloud', 'rain', 'drizzle', 'storm', 'fog'].includes(pt.icon)
                  ? 'animate-drift'
                  : pt.icon === 'sun'
                    ? 'animate-shine'
                    : ''
              }`}>
                {iconMap[pt.icon] || '🌤️'}
              </span>
              <p className={`text-[13px] font-semibold mt-1 
                ${pt.rain ? 'text-red-600 dark:text-red-400' : 'text-gray-800 dark:text-slate-200'}`}>
                {pt.tempStr ?? `${pt.temp}°C`}
              </p>
              <p className={`text-[10px] 
                ${pt.rain ? 'text-red-400 dark:text-red-300' : 'text-gray-400 dark:text-slate-400'}`}>
                {pt.condition}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && points.length === 0 && (
        <p className="text-[12px] text-gray-300 dark:text-slate-600 py-3 text-center">
          Waiting for location to load weather…
        </p>
      )}

    </div>
  )
}