export default function RouteSummaryCards({ summary }) {
  const cards = [
    { label: 'Distance', value: summary.distance },
    { label: 'Est. time', value: summary.duration },
    { label: 'Rain risk', value: summary.rainRisk, danger: summary.rainRisk === 'High' },
    { label: 'Avg temp', value: summary.avgTemp },
  ]

  return (
    <div className="grid grid-cols-4 gap-2 px-4 pt-3">
      {cards.map(c => (
        <div 
          key={c.label} 
          className={`
            rounded-xl p-2.5 text-center transition-colors duration-200
            ${c.danger 
              ? 'bg-[#fff0f0] border border-[#f5c6c6]' 
              : 'bg-[#f5f6fa] border border-transparent'}
          `}
        >
          {/* Label */}
          <div className={`text-[10px] mb-1 font-medium tracking-tight ${c.danger ? 'text-[#c0392b]' : 'text-gray-400'}`}>
            {c.label}
          </div>
          
          {/* Value */}
          <div className={`text-[14px] font-semibold ${c.danger ? 'text-[#c0392b]' : 'text-[#1a1a2e]'}`}>
            {c.value}
          </div>
        </div>
      ))}
    </div>
  )
}