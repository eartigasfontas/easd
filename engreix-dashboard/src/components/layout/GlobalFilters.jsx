import { getGeneticaColor } from '../../lib/constants'

function MultiSelectGroup({ label, options, selected, onToggle, renderLabel }) {
  return (
    <div className="mb-4">
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => {
          const value = typeof opt === 'object' ? opt.value ?? opt.num ?? opt : opt
          const display = renderLabel ? renderLabel(opt) : String(opt)
          const active = selected.includes(value)
          return (
            <button
              key={value}
              onClick={() => onToggle(value)}
              className={`px-2 py-0.5 rounded text-xs font-medium border transition-colors ${
                active
                  ? 'bg-blue-600 border-blue-500 text-white'
                  : 'bg-slate-700 border-slate-600 text-slate-300 hover:bg-slate-600'
              }`}
            >
              {display}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default function GlobalFilters({ filterOptions, filters, toggleFilter, setGranja, resetFilters }) {
  const { anys, mesos, genetiques, granjes } = filterOptions
  const hasActive =
    filters.anys.length > 0 || filters.mesos.length > 0 || filters.genetiques.length > 0 || filters.granja

  return (
    <div className="h-full flex flex-col overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Filtres</h2>
        {hasActive && (
          <button
            onClick={resetFilters}
            className="text-xs text-red-400 hover:text-red-300 transition-colors"
          >
            Netejar
          </button>
        )}
      </div>

      <MultiSelectGroup
        label="Any"
        options={anys}
        selected={filters.anys}
        onToggle={(v) => toggleFilter('anys', v)}
        renderLabel={(v) => String(v)}
      />

      <MultiSelectGroup
        label="Mes"
        options={mesos.map((m) => ({ value: m.num, display: m.nom }))}
        selected={filters.mesos}
        onToggle={(v) => toggleFilter('mesos', v)}
        renderLabel={(opt) => opt.display}
      />

      <div className="mb-4">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Genètica</p>
        <div className="flex flex-wrap gap-1.5">
          {genetiques.map((g) => {
            const active = filters.genetiques.includes(g)
            const color = getGeneticaColor(g)
            return (
              <button
                key={g}
                onClick={() => toggleFilter('genetiques', g)}
                className={`px-2 py-0.5 rounded text-xs font-medium border transition-colors ${
                  active ? 'text-white' : 'text-slate-300 bg-slate-700 border-slate-600 hover:bg-slate-600'
                }`}
                style={active ? { backgroundColor: color, borderColor: color } : {}}
              >
                {g}
              </button>
            )
          })}
        </div>
      </div>

      <div className="mb-4">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Granja</p>
        <select
          value={filters.granja}
          onChange={(e) => setGranja(e.target.value)}
          className="w-full bg-slate-700 border border-slate-600 text-slate-200 text-xs rounded px-2 py-1.5 focus:outline-none focus:border-blue-500"
        >
          <option value="">Totes les granjes</option>
          {granjes.map((g) => (
            <option key={g.codi} value={g.codi}>
              {g.nom} ({g.codi})
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
