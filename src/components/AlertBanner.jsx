const styleMap = {
  clear:   { bg: 'bg-green-50 dark:bg-green-950/20',  border: 'border-green-200 dark:border-green-900/40',  text: 'text-green-800 dark:text-green-300',  icon: '✅' },
  warning: { bg: 'bg-yellow-50 dark:bg-yellow-950/20', border: 'border-yellow-200 dark:border-yellow-900/40', text: 'text-yellow-800 dark:text-yellow-300', icon: '⚠️' },
  danger:  { bg: 'bg-red-50 dark:bg-red-950/20',    border: 'border-red-200 dark:border-red-900/40',    text: 'text-red-800 dark:text-red-300',    icon: '🌧️' },
  go:      { bg: 'bg-green-50 dark:bg-green-950/20',  border: 'border-green-200 dark:border-green-900/40',  text: 'text-green-700 dark:text-green-400',  icon: '🏍️' },
  caution: { bg: 'bg-yellow-50 dark:bg-yellow-950/20', border: 'border-yellow-200 dark:border-yellow-900/40', text: 'text-yellow-800 dark:text-yellow-300', icon: '🌦️' },
  wait:    { bg: 'bg-red-50 dark:bg-red-950/20',    border: 'border-red-200 dark:border-red-900/40',    text: 'text-red-800 dark:text-red-300',    icon: '🛑' },
}

export default function AlertBanner({ summary, onClose }) {
  if (!summary) return null

  const alertStyle     = styleMap[summary.alert?.type]     ?? styleMap.clear
  const departureStyle = styleMap[summary.departure?.type] ?? styleMap.go

  return (
    <div className="w-full flex flex-col gap-2">

      {/* Rain alert */}
      <div className={`rounded-xl border px-4 py-3 shadow-sm transition-colors ${alertStyle.bg} ${alertStyle.border}`}>
        <div className="flex items-start gap-2">
          <span className="text-base leading-none mt-0.5 shrink-0">{alertStyle.icon}</span>
          <div className="flex-1 min-w-0">
            <p className={`text-[13px] font-semibold ${alertStyle.text}`}>
              {summary.alert?.title}
            </p>
            <p className={`text-[12px] mt-0.5 ${alertStyle.text} opacity-80`}>
              {summary.alert?.message}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-300 dark:text-slate-600 hover:text-gray-500 dark:hover:text-slate-400 transition-colors shrink-0 ml-1 cursor-pointer"
            aria-label="Dismiss"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Temp range + rain risk */}
      <div className="flex gap-2">
        <div className="flex items-center gap-2 bg-white dark:bg-slate-900 rounded-xl border border-gray-100 dark:border-slate-800 shadow-sm px-3 py-2 flex-1 transition-colors">
          <span className="text-base shrink-0">🌡️</span>
          <div className="min-w-0">
            <p className="text-[10px] text-gray-400 dark:text-slate-500 leading-none mb-0.5">Temp on route</p>
            <p className="text-[13px] font-semibold text-gray-800 dark:text-slate-200 truncate">
              {summary.minTemp} – {summary.maxTemp}
              <span className="font-normal text-gray-400 dark:text-slate-500 ml-1">avg {summary.avgTemp}</span>
            </p>
          </div>
        </div>
        <div className={`flex items-center justify-center rounded-xl border shadow-sm px-4 py-2 shrink-0 transition-colors ${alertStyle.bg} ${alertStyle.border}`}>
          <div className="text-center">
            <p className={`text-[10px] leading-none mb-0.5 ${alertStyle.text} opacity-70`}>Risk</p>
            <p className={`text-[13px] font-bold ${alertStyle.text}`}>{summary.rainRisk}</p>
          </div>
        </div>
      </div>

      {/* Departure advice */}
      <div className={`rounded-xl border px-4 py-2.5 flex items-center gap-2 shadow-sm transition-colors ${departureStyle.bg} ${departureStyle.border}`}>
        <span className="text-base shrink-0">{departureStyle.icon}</span>
        <p className={`text-[12px] leading-snug ${departureStyle.text}`}>
          {summary.departure?.message}
        </p>
      </div>

    </div>
  )
}