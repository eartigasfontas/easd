import { useState, useMemo } from 'react'
import { isReproductora } from '../../lib/constants'

function fmt(v, dec = 2) {
  if (v === null || v === undefined) return '—'
  return Number(v).toFixed(dec)
}

function avg(arr, key) {
  const valid = arr.filter((r) => r[key] !== null && r[key] !== undefined && !isReproductora(r))
  if (!valid.length) return null
  return valid.reduce((s, r) => s + Number(r[key]), 0) / valid.length
}

function metricColor(value, avg, lowerBetter) {
  if (value === null || avg === null) return ''
  const better = lowerBetter ? value < avg : value > avg
  return better ? 'text-emerald-400' : 'text-red-400'
}

const COLUMNS = [
  { key: 'codi_original', label: 'Codi', type: 'text' },
  { key: 'nom_granja', label: 'Granja', type: 'text' },
  { key: 'any_', label: 'Any', type: 'num' },
  { key: 'mes_nom', label: 'Mes', type: 'text' },
  { key: 'data_ini', label: 'Data ini', type: 'text' },
  { key: 'data_liq', label: 'Data liq', type: 'text' },
  { key: 'genetica', label: 'Genètica', type: 'text' },
  { key: 'cal_nom', label: 'Calendari', type: 'text' },
  { key: 'caps_entrada', label: 'Caps ent.', type: 'num' },
  { key: 'caps_sortida', label: 'Caps sort.', type: 'num' },
  { key: 'conversio', label: 'Conversió', type: 'metric', dec: 3, lowerBetter: true },
  { key: 'creixement', label: 'Creix. g/d', type: 'metric', dec: 1, lowerBetter: false },
  { key: 'per_baixes', label: '% Baixes', type: 'metric', dec: 2, lowerBetter: true },
  { key: 'pes_entrada', label: 'Pes ent.', type: 'num', dec: 1 },
  { key: 'pes_sortida', label: 'Pes sort.', type: 'num', dec: 1 },
  { key: 'estada', label: 'Estada', type: 'num' },
  { key: 'cost_carn', label: 'Cost carn', type: 'num', dec: 3 },
  { key: 'resultat', label: 'Resultat', type: 'num', dec: 2 },
  { key: 'medicaments', label: 'Medic.', type: 'num', dec: 2 },
  { key: 'ing_net', label: 'Ing. net', type: 'num', dec: 2 },
]

function ComparePanel({ rows, onClose }) {
  if (!rows.length) return null
  return (
    <div className="fixed inset-y-0 right-0 w-[480px] bg-slate-900 border-l border-slate-700 z-50 flex flex-col shadow-2xl">
      <div className="flex items-center justify-between p-4 border-b border-slate-700">
        <h3 className="font-semibold text-slate-200">Comparació</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-200 text-lg">✕</button>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        <table className="w-full text-xs">
          <thead>
            <tr>
              <th className="px-2 py-1 text-left text-slate-400 font-medium">Mètrica</th>
              {rows.map((r) => (
                <th key={r.id} className="px-2 py-1 text-left text-slate-300 font-medium">{r.codi_original}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COLUMNS.map((col) => (
              <tr key={col.key} className="border-t border-slate-800">
                <td className="px-2 py-1.5 text-slate-400 whitespace-nowrap">{col.label}</td>
                {rows.map((r) => {
                  const v = r[col.key]
                  return (
                    <td key={r.id} className="px-2 py-1.5 text-slate-200 font-mono">
                      {v === null || v === undefined ? '—' : col.dec ? fmt(v, col.dec) : String(v)}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default function DetallEngreixades({ filteredData }) {
  const [sortKey, setSortKey] = useState('data_ini')
  const [sortDir, setSortDir] = useState('desc')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState([])
  const [showCompare, setShowCompare] = useState(false)

  const avgConversio = useMemo(() => avg(filteredData, 'conversio'), [filteredData])
  const avgCreixement = useMemo(() => avg(filteredData, 'creixement'), [filteredData])
  const avgBaixes = useMemo(() => avg(filteredData, 'per_baixes'), [filteredData])

  const displayed = useMemo(() => {
    let rows = filteredData
    if (search.trim()) {
      const q = search.toLowerCase()
      rows = rows.filter(
        (r) =>
          r.codi_original?.toLowerCase().includes(q) ||
          r.nom_granja?.toLowerCase().includes(q) ||
          r.genetica?.toLowerCase().includes(q) ||
          String(r.any_).includes(q)
      )
    }
    return [...rows].sort((a, b) => {
      const va = a[sortKey] ?? ''
      const vb = b[sortKey] ?? ''
      if (va < vb) return sortDir === 'asc' ? -1 : 1
      if (va > vb) return sortDir === 'asc' ? 1 : -1
      return 0
    })
  }, [filteredData, search, sortKey, sortDir])

  function toggleSort(key) {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortKey(key); setSortDir('asc') }
  }

  function toggleSelect(id) {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id)
      if (prev.length >= 3) return prev
      return [...prev, id]
    })
  }

  const compareRows = filteredData.filter((r) => selected.includes(r.id))

  const SortTh = ({ label, field }) => (
    <th
      className="px-3 py-2 text-left text-xs font-semibold text-slate-400 uppercase cursor-pointer hover:text-slate-200 whitespace-nowrap"
      onClick={() => toggleSort(field)}
    >
      {label} {sortKey === field ? (sortDir === 'asc' ? '↑' : '↓') : ''}
    </th>
  )

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-xl font-bold text-slate-100">Detall Engreixades</h2>
        <div className="flex items-center gap-3">
          <input
            type="search"
            placeholder="Cerca codi, granja, genètica…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-slate-700 border border-slate-600 text-slate-200 text-sm rounded px-3 py-1.5 w-64 focus:outline-none focus:border-blue-500 placeholder-slate-500"
          />
          {selected.length >= 2 && (
            <button
              onClick={() => setShowCompare(true)}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-sm rounded-lg font-medium transition-colors"
            >
              Comparar {selected.length} lots
            </button>
          )}
          <span className="text-sm text-slate-400">{displayed.length} lots</span>
        </div>
      </div>

      {selected.length > 0 && (
        <p className="text-xs text-slate-500">
          {selected.length}/3 lots seleccionats per comparar.{' '}
          <button onClick={() => setSelected([])} className="text-red-400 hover:text-red-300">Netejar selecció</button>
        </p>
      )}

      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
        <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-slate-900 z-10">
              <tr>
                <th className="px-3 py-2 w-8"></th>
                <SortTh label="Codi" field="codi_original" />
                <SortTh label="Granja" field="nom_granja" />
                <SortTh label="Any" field="any_" />
                <SortTh label="Mes" field="mes_num" />
                <SortTh label="Genètica" field="genetica" />
                <SortTh label="Calendari" field="cal_nom" />
                <SortTh label="Caps ent." field="caps_entrada" />
                <SortTh label="Caps sort." field="caps_sortida" />
                <SortTh label="Conversió" field="conversio" />
                <SortTh label="Creix." field="creixement" />
                <SortTh label="% Baixes" field="per_baixes" />
                <SortTh label="Pes sort." field="pes_sortida" />
                <SortTh label="Estada" field="estada" />
                <SortTh label="Resultat" field="resultat" />
                <SortTh label="Data ini" field="data_ini" />
                <SortTh label="Data liq" field="data_liq" />
              </tr>
            </thead>
            <tbody>
              {displayed.map((r) => {
                const reproductora = isReproductora(r)
                const isSelected = selected.includes(r.id)
                return (
                  <tr
                    key={r.id}
                    className={`border-t border-slate-700 transition-colors ${isSelected ? 'bg-slate-700' : 'hover:bg-slate-750'}`}
                  >
                    <td className="px-3 py-2">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(r.id)}
                        disabled={!isSelected && selected.length >= 3}
                        className="accent-blue-500"
                      />
                    </td>
                    <td className="px-3 py-2 font-mono text-slate-300">{r.codi_original}</td>
                    <td className="px-3 py-2 text-slate-300 whitespace-nowrap">{r.nom_granja}</td>
                    <td className="px-3 py-2 text-slate-400">{r.any_}</td>
                    <td className="px-3 py-2 text-slate-400">{r.mes_nom}</td>
                    <td className="px-3 py-2 font-medium text-slate-200">{r.genetica || '—'}</td>
                    <td className="px-3 py-2 text-slate-500 max-w-[140px] truncate">{r.cal_nom}</td>
                    <td className="px-3 py-2 text-right text-slate-400">{r.caps_entrada?.toLocaleString('ca-ES')}</td>
                    <td className="px-3 py-2 text-right font-medium text-slate-300">{r.caps_sortida?.toLocaleString('ca-ES')}</td>
                    <td className={`px-3 py-2 text-right font-mono ${reproductora ? 'text-slate-600' : metricColor(r.conversio, avgConversio, true)}`}>
                      {reproductora ? '—' : fmt(r.conversio, 3)}
                    </td>
                    <td className={`px-3 py-2 text-right font-mono ${reproductora ? 'text-slate-600' : metricColor(r.creixement, avgCreixement, false)}`}>
                      {reproductora ? '—' : fmt(r.creixement, 1)}
                    </td>
                    <td className={`px-3 py-2 text-right font-mono ${reproductora ? 'text-slate-600' : metricColor(r.per_baixes, avgBaixes, true)}`}>
                      {reproductora ? '—' : fmt(r.per_baixes, 2)}
                    </td>
                    <td className="px-3 py-2 text-right text-slate-400">{reproductora ? '—' : fmt(r.pes_sortida, 1)}</td>
                    <td className="px-3 py-2 text-right text-slate-400">{reproductora ? '—' : r.estada}</td>
                    <td className={`px-3 py-2 text-right font-mono ${r.resultat > 0 ? 'text-emerald-400' : r.resultat < 0 ? 'text-red-400' : 'text-slate-400'}`}>
                      {fmt(r.resultat, 2)}
                    </td>
                    <td className="px-3 py-2 text-slate-400">{r.data_ini}</td>
                    <td className="px-3 py-2 text-slate-400">{r.data_liq ?? <span className="text-amber-500">En curs</span>}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showCompare && <ComparePanel rows={compareRows} onClose={() => setShowCompare(false)} />}
    </div>
  )
}
