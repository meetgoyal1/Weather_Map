import { useState, useRef, useEffect } from 'react'

export default function SearchBar({ currentLocation, onSearch, onClear, routeInfo, isLoading }) {
  const [destination, setDestination]         = useState('')
  const [suggestions, setSuggestions]         = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [serviceReady, setServiceReady]       = useState(false)
  const debounceTimer            = useRef(null)
  const sessionToken             = useRef(null)
  const AutocompleteSuggestion   = useRef(null)
  const AutocompleteSessionToken = useRef(null)

  // Load Places library via new importLibrary API
  useEffect(() => {
    const load = async () => {
      try {
        const places = await window.google.maps.importLibrary('places')
        AutocompleteSuggestion.current   = places.AutocompleteSuggestion
        AutocompleteSessionToken.current = places.AutocompleteSessionToken
        sessionToken.current             = new places.AutocompleteSessionToken()
        setServiceReady(true)
      } catch (e) {
        console.error('Places library failed to load', e)
      }
    }

    if (window.google?.maps?.importLibrary) {
      load()
    } else {
      const interval = setInterval(() => {
        if (window.google?.maps?.importLibrary) {
          clearInterval(interval)
          load()
        }
      }, 200)
      return () => clearInterval(interval)
    }
  }, [])

  const fetchSuggestions = async (input) => {
    if (!AutocompleteSuggestion.current || input.length < 2) {
      setSuggestions([])
      setShowSuggestions(false)
      return
    }

    try {
      const request = {
        input,
        sessionToken:        sessionToken.current,
        includedRegionCodes: ['in'],
        language:            'en-IN',
      }

      if (currentLocation) {
        request.locationBias = {
          center: { lat: currentLocation.lat, lng: currentLocation.lng },
          radius: 50000,
        }
      }

      const { suggestions } =
        await AutocompleteSuggestion.current.fetchAutocompleteSuggestions(request)

      setSuggestions(suggestions ?? [])
      setShowSuggestions((suggestions ?? []).length > 0)
    } catch (e) {
      console.error('Autocomplete error', e)
      setSuggestions([])
      setShowSuggestions(false)
    }
  }

  const handleInput = (e) => {
    const val = e.target.value
    setDestination(val)
    if (!val.trim()) {
      setSuggestions([])
      setShowSuggestions(false)
      return
    }
    clearTimeout(debounceTimer.current)
    debounceTimer.current = setTimeout(() => fetchSuggestions(val), 300)
  }

  const handleSelect = (suggestion) => {
    const text = suggestion.placePrediction?.text?.text ?? ''
    setDestination(text)
    setSuggestions([])
    setShowSuggestions(false)
    if (AutocompleteSessionToken.current) {
      sessionToken.current = new AutocompleteSessionToken.current()
    }
  }

  const handleGo = () => {
    if (!destination.trim() || !currentLocation) return
    setShowSuggestions(false)
    onSearch({ origin: currentLocation, destination: destination.trim() })
  }

  const handleClear = () => {
    setDestination('')
    setSuggestions([])
    setShowSuggestions(false)
    onClear()
  }

  const getMainText = (s) =>
    s.placePrediction?.structuredFormat?.mainText?.text ??
    s.placePrediction?.text?.text?.split(',')[0] ?? ''

  const getSecondaryText = (s) =>
    s.placePrediction?.structuredFormat?.secondaryText?.text ?? ''

  return (
    <div className="w-full">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-800 transition-colors">

        {/* Origin */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 dark:border-slate-800/60 transition-colors">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shrink-0" />
          <span className="flex-1 text-[13px] text-gray-500 dark:text-slate-400 truncate">
            {currentLocation ? 'Current location' : 'Getting your location…'}
          </span>
          {currentLocation
            ? <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50 shrink-0 transition-colors">GPS</span>
            : <span className="w-3.5 h-3.5 rounded-full border-2 border-blue-400 border-t-transparent animate-spin shrink-0" />
          }
        </div>

        {/* Destination */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 dark:border-slate-800/60 transition-colors">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0" />
          <input
            className="flex-1 text-[13px] text-gray-800 dark:text-slate-100 outline-none placeholder:text-gray-400 dark:placeholder:text-slate-500 bg-transparent"
            value={destination}
            onChange={handleInput}
            placeholder={serviceReady ? 'Where are you going?' : 'Loading search…'}
            onKeyDown={e => e.key === 'Enter' && handleGo()}
          />
          {destination && (
            <button onClick={handleClear} className="text-gray-300 dark:text-slate-600 hover:text-gray-500 dark:hover:text-slate-400 transition-colors shrink-0 cursor-pointer">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Autocomplete dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div className="border-b border-gray-100 dark:border-slate-800/60 transition-colors">
            {suggestions.slice(0, 5).map((s, i) => (
              <button
                key={s.placePrediction?.placeId ?? i}
                onClick={() => handleSelect(s)}
                className={`w-full flex items-start gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors text-left cursor-pointer
                  ${i < Math.min(suggestions.length, 5) - 1 ? 'border-b border-gray-50 dark:border-slate-800/30' : ''}`}
              >
                <svg className="w-3.5 h-3.5 text-gray-300 dark:text-slate-600 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                </svg>
                <div className="min-w-0">
                  <p className="text-[13px] text-gray-800 dark:text-slate-200 font-medium truncate">{getMainText(s)}</p>
                  {getSecondaryText(s) && (
                    <p className="text-[11px] text-gray-400 dark:text-slate-500 truncate mt-0.5">{getSecondaryText(s)}</p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Route info bar */}
        {routeInfo && !showSuggestions && (
          <div className="flex items-center justify-between px-4 py-2 bg-gray-50 dark:bg-slate-800/30 border-b border-gray-100 dark:border-slate-800/60 transition-colors">
            <div className="flex items-center gap-1.5 text-[12px] text-gray-500 dark:text-slate-400">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
              {routeInfo.distance}
            </div>
            <div className="flex items-center gap-1.5 text-[12px] text-gray-500 dark:text-slate-400">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {routeInfo.duration}
            </div>
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-green-50 dark:bg-green-950/40 text-green-600 dark:text-green-400 border border-green-100 dark:border-green-900/50 transition-colors">
              Route found ✓
            </span>
          </div>
        )}

        {/* Go button */}
        <div className="px-3 py-3">
          <button
            onClick={handleGo}
            disabled={!currentLocation || !destination.trim() || isLoading}
            className="w-full py-2.5 rounded-xl text-[13px] font-semibold transition-all cursor-pointer
              bg-gray-900 dark:bg-slate-800 text-white dark:text-slate-200 hover:bg-gray-800 dark:hover:bg-slate-700 active:scale-[0.98]
              disabled:opacity-40 disabled:cursor-not-allowed
              flex items-center justify-center gap-2"
          >
            {isLoading
              ? <><span className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />Finding route…</>
              : !currentLocation ? 'Waiting for location…'
              : '🔍  Check weather on route'
            }
          </button>
        </div>

      </div>
    </div>
  )
}