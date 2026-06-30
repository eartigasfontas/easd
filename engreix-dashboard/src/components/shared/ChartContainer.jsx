export default function ChartContainer({ title, children, className = '' }) {
  return (
    <div className={`bg-slate-800 rounded-xl border border-slate-700 p-4 ${className}`}>
      {title && <h3 className="text-sm font-semibold text-slate-300 mb-4 uppercase tracking-wide">{title}</h3>}
      <div className="w-full">{children}</div>
    </div>
  )
}
