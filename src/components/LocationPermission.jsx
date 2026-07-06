export default function LocationPermission({ onAllow, onDeny }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-7 w-[300px] text-center mx-4 border border-gray-100 dark:border-slate-800 transition-colors">

        <div className="w-14 h-14 rounded-full bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center mx-auto mb-4 transition-colors">
          <svg className="w-7 h-7 text-blue-500 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>

        <h2 className="text-[17px] font-semibold text-gray-900 dark:text-slate-100 mb-2">
          Allow location access
        </h2>
        <p className="text-[13px] text-gray-500 dark:text-slate-400 leading-relaxed mb-6">
          RideReady needs your location to show nearby weather and set it as your starting point automatically.
        </p>

        <button
          onClick={onAllow}
          className="w-full py-3 bg-gray-900 dark:bg-slate-800 text-white dark:text-slate-200 text-[14px] font-medium rounded-xl mb-2 hover:bg-gray-800 dark:hover:bg-slate-700 active:scale-[0.98] transition-all cursor-pointer"
        >
          Allow while using app
        </button>

        <button
          onClick={onDeny}
          className="w-full py-2 text-[13px] text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-400 transition-colors cursor-pointer"
        >
          Not now
        </button>

      </div>
    </div>
  )
}