import { NavLink } from 'react-router-dom'
import GlobalFilters from './GlobalFilters'
import RefreshButton from '../shared/RefreshButton'

const NAV_ITEMS = [
  { to: '/', label: 'Resum Global', icon: '📊' },
  { to: '/genetiques', label: 'Comparativa Genètiques', icon: '🧬' },
  { to: '/evolucio', label: 'Evolució Temporal', icon: '📈' },
  { to: '/granja', label: 'Vista per Granja', icon: '🐖' },
  { to: '/detall', label: 'Detall Engreixades', icon: '📋' },
  { to: '/impacte-conversio', label: 'Impacte Cost Conversió', icon: '💶' },
]

export default function Sidebar({ filterOptions, filters, toggleFilter, setGranja, resetFilters, lastUpdated }) {
  return (
    <aside className="w-64 min-w-64 bg-slate-900 border-r border-slate-700 flex flex-col h-screen sticky top-0 overflow-hidden">
      <div className="p-4 border-b border-slate-700">
        <h1 className="text-base font-bold text-white leading-tight">Engreix Dashboard</h1>
        <p className="text-xs text-slate-500 mt-0.5">Dades de producció</p>
      </div>

      <nav className="p-3 border-b border-slate-700">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-2 px-3 py-2 rounded-lg text-sm mb-0.5 transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white font-medium'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`
            }
          >
            <span className="text-base">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="flex-1 p-4 overflow-y-auto">
        <GlobalFilters
          filterOptions={filterOptions}
          filters={filters}
          toggleFilter={toggleFilter}
          setGranja={setGranja}
          resetFilters={resetFilters}
        />
      </div>

      <div className="p-3 border-t border-slate-700 flex flex-col gap-2">
        <RefreshButton />
        {lastUpdated && (
          <p className="text-xs text-slate-500">
            Actualitzat: {lastUpdated.toLocaleTimeString('ca-ES')}
          </p>
        )}
      </div>
    </aside>
  )
}
