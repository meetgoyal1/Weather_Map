import { OverlayView } from '@react-google-maps/api'

const iconMap = {
  sun:     '☀️',
  cloud:   '☁️',
  rain:    '🌧️',
  drizzle: '🌦️',
  storm:   '⛈️',
  fog:     '🌫️',
  snow:    '❄️',
}

export default function WeatherMarker({ position, temp, condition, icon, isRain }) {
  return (
    <OverlayView
      position={position}
      mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
    >
      <div className="flex flex-col items-center gap-0.5 -translate-x-1/2 -translate-y-full cursor-default select-none">

        {/* Bubble */}
        <div className={`
          flex flex-col items-center px-2.5 py-1.5 rounded-lg shadow-md text-center border backdrop-blur-sm transition-colors
          ${isRain 
            ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900/50' 
            : 'bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-850'}
        `}>
          <span className={`text-lg leading-none inline-block ${
            ['cloud', 'rain', 'drizzle', 'storm', 'fog'].includes(icon)
              ? 'animate-drift'
              : icon === 'sun'
                ? 'animate-shine'
                : ''
          }`}>
            {iconMap[icon] || '🌤️'}
          </span>
          <span className={`text-[12px] font-semibold mt-0.5 
            ${isRain ? 'text-red-600 dark:text-red-300' : 'text-gray-800 dark:text-slate-100'}`}>
            {typeof temp === 'number' ? `${temp}°C` : temp}
          </span>
          <span className={`text-[10px] 
            ${isRain ? 'text-red-400 dark:text-red-400' : 'text-gray-400 dark:text-slate-400'}`}>
            {condition}
          </span>
        </div>

        {/* Tail */}
        <div className={`w-px h-2 ${isRain ? 'bg-red-300 dark:bg-red-900/50' : 'bg-gray-300 dark:bg-slate-800'}`} />

        {/* Pin */}
        <div className={`w-2 h-2 rounded-full border-2 border-white dark:border-slate-900 shadow ${isRain ? 'bg-red-500' : 'bg-blue-500'}`} />

      </div>
    </OverlayView>
  )
}