export default function KPICard({ label, value, unit = '', subtitle, direction, size = 'md' }) {
  const sizeClass = size === 'lg' ? 'p-6' : 'p-4'
  const valueClass = size === 'lg' ? 'text-4xl' : 'text-2xl'

  let directionColor = 'text-slate-100'
  if (direction === 'lower-better' && value !== null) directionColor = 'text-blue-400'
  if (direction === 'higher-better' && value !== null) directionColor = 'text-emerald-400'

  const display = value === null || value === undefined ? '—' : typeof value === 'number' ? value.toFixed(2) : value

  return (
    <div className={`bg-slate-800 rounded-xl border border-slate-700 ${sizeClass} flex flex-col gap-1`}>
      <p className="text-xs text-slate-400 uppercase tracking-wide font-medium">{label}</p>
      <p className={`${valueClass} font-bold ${directionColor} leading-none`}>
        {display}
        {value !== null && value !== undefined && unit && <span className="text-base font-normal text-slate-400 ml-1">{unit}</span>}
      </p>
      {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
    </div>
  )
}
