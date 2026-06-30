import { useState, useMemo } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts'
import KPICard from '../shared/KPICard'
import ChartContainer from '../shared/ChartContainer'
import { isReproductora } from '../../lib/constants'

function avg(rows, key) {
  const valid = rows.filter((r) => r[key] !== null && r[key] !== undefined && !isReproductora(r))
  if (!valid.length) return null
  return valid.reduce((s, r) => s + Number(r[key]), 0) / valid.length
}

function fmt(v, dec = 2) {
  if (v === null || v === undefined) return '—'
  return Number(v).toFixed(dec)
}

const tooltipStyle = { background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }
const tickStyle = { fill: '#94a3b8', fontSize: 11 }

export default function VistaGranja({ filteredData, filterOptions }) {
  const { granjes } = filterOptions
  const [selectedCodi, setSelectedCodi] = useState('')
  const [sortKey, setSortKey] = useState('data_ini')
  const [sortDir, setSortDir] = useState('desc')

  const granjaData = useMemo(() => {
    if (!selectedCodi) return filteredData
    return filteredData.filter((r) => r.codi_granja === selectedCodi)
  }, [filteredData, selectedCodi])

  const granjaProduction = useMemo(() => granjaData.filter((r) => !isReproductora(r)), [granjaData])

  const sorted = useMemo(() => {
    return [...granjaData].sort((a, b) => {
      const va = a[sortKey] ?? ''
      const vb = b[sortKey] ?? ''
      if (va < vb) return sortDir === 'asc' ? -1 : 1
      if (va > vb) return sortDir === 'asc' ? 1 : -1
      return 0
    })
  }, [granjaData, sortKey, sortDir])

  const timelineData = useMemo(() => {
    return granjaProduction
      .filter((r) => r.data_ini && r.conversio !== null)
      .sort((a, b) => a.data_ini.localeCompare(b.data_ini))
      .map((r) => ({
        data: r.data_ini?.slice(0, 7),
        conversio: r.conversio !== null ? Number(r.conversio) : null,
        creixement: r.creixement !== null ? Number(r.creixement) : null,
      }))
  }, [granjaProduction])

  function toggleSort(key) {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortKey(key); setSortDir('asc') }
  }

  const SortTh = ({ label, field }) => (
    <th
      className="px-3 py-2 text-left text-xs font-semibold text-slate-400 uppercase cursor-pointer hover:text-slate-200 whitespace-nowrap"
      onClick={() => toggleSort(field)}
    >
      {label} {sortKey === field ? (sortDir === 'asc' ? '↑' : '↓') : ''}
    </th>
  )

  const nomGranja = selectedCodi
    ? granjes.find((g) => g.codi === selectedCodi)?.nom ?? selectedCodi
    : 'Totes les granjes'

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4 flex-wrap">
        <h2 className="text-xl font-bold text-slate-100">Vista per Granja</h2>
        <select
          value={selectedCodi}
          onChange={(e) => setSelectedCodi(e.target.value)}
          className="bg-slate-700 border border-slate-600 text-slate-200 text-sm rounded px-3 py-1.5 focus:outline-none focus:border-blue-500"
        >
          <option value="">Totes les granjes</option>
          {granjes.map((g) => (
            <option key={g.codi} value={g.codi}>{g.nom} ({g.codi})</option>
          ))}
        </select>
        <span className="text-sm text-slate-400">{granjaData.length} lots</span>
      </div>

      {/* Summary KPIs */}
      {selectedCodi && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KPICard label="Conversió (mitj.)" value={avg(granjaData, 'conversio')} direction="lower-better" />
            <KPICard label="Creixement (mitj.)" value={avg(granjaData, 'creixement')} unit="g/dia" direction="higher-better" />
            <KPICard label="% Baixes (mitj.)" value={avg(granjaData, 'per_baixes')} unit="%" direction="lower-better" />
            <KPICard label="Cost Carn (mitj.)" value={avg(granjaData, 'cost_carn')} unit="€" />
          </div>

          {timelineData.length > 1 && (
            <ChartContainer title={`Evolució conversió i creixement — ${nomGranja}`}>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={timelineData} margin={{ top: 4, right: 24, left: 0, bottom: 4 }}>
                  <CartesianGrid stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="data" tick={tickStyle} axisLine={false} tickLine={false} />
                  <YAxis yAxisId="left" tick={tickStyle} axisLine={false} tickLine={false} width={40} />
                  <YAxis yAxisId="right" orientation="right" tick={tickStyle} axisLine={false} tickLine={false} width={50} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => v?.toFixed(3) ?? '—'} />
                  <Legend formatter={(v) => <span style={{ color: '#94a3b8', fontSize: 11 }}>{v}</span>} />
                  <Line yAxisId="left" type="monotone" dataKey="conversio" stroke="#ef4444" strokeWidth={2} dot={false} connectNulls name="Conversió" />
                  <Line yAxisId="right" type="monotone" dataKey="creixement" stroke="#22c55e" strokeWidth={2} dot={false} connectNulls name="Creixement (g/dia)" />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          )}
        </>
      )}

      {/* Full history table */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
        <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-slate-900 z-10">
              <tr>
                <SortTh label="Codi" field="codi_original" />
                <SortTh label="Granja" field="nom_granja" />
                <SortTh label="Any" field="any_" />
                <SortTh label="Mes" field="mes_num" />
                <SortTh label="Data ini" field="data_ini" />
                <SortTh label="Data liq" field="data_liq" />
                <SortTh label="Genètica" field="genetica" />
                <SortTh label="Cal" field="cal_nom" />
                <SortTh label="Caps ent." field="caps_entrada" />
                <SortTh label="Caps sort." field="caps_sortida" />
                <SortTh label="Conversió" field="conversio" />
                <SortTh label="Creix." field="creixement" />
                <SortTh label="% Baixes" field="per_baixes" />
              </tr>
            </thead>
            <tbody>
              {sorted.map((r) => {
                const reproductora = isReproductora(r)
                return (
                  <tr key={r.id} className="border-t border-slate-700 hover:bg-slate-750 transition-colors">
                    <td className="px-3 py-2 font-mono text-slate-300">{r.codi_original}</td>
                    <td className="px-3 py-2 text-slate-300 whitespace-nowrap">{r.nom_granja}</td>
                    <td className="px-3 py-2 text-slate-400">{r.any_}</td>
                    <td className="px-3 py-2 text-slate-400">{r.mes_nom}</td>
                    <td className="px-3 py-2 text-slate-400">{r.data_ini}</td>
                    <td className="px-3 py-2 text-slate-400">{r.data_liq ?? <span className="text-amber-500">En curs</span>}</td>
                    <td className="px-3 py-2 font-medium" style={{ color: '#' + (r.genetica ? '' : '9ca3af') }}>
                      {r.genetica || '—'}
                    </td>
                    <td className="px-3 py-2 text-slate-500 text-xs">{r.cal_nom}</td>
                    <td className="px-3 py-2 text-slate-400 text-right">{r.caps_entrada?.toLocaleString('ca-ES')}</td>
                    <td className="px-3 py-2 text-slate-300 text-right font-medium">{r.caps_sortida?.toLocaleString('ca-ES')}</td>
                    <td className="px-3 py-2 text-right">{reproductora ? <span className="text-slate-600">—</span> : fmt(r.conversio, 3)}</td>
                    <td className="px-3 py-2 text-right">{reproductora ? <span className="text-slate-600">—</span> : fmt(r.creixement, 1)}</td>
                    <td className="px-3 py-2 text-right">{reproductora ? <span className="text-slate-600">—</span> : fmt(r.per_baixes, 2)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
