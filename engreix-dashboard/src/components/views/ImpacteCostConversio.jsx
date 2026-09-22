import { useState, useMemo } from 'react'
import ChartContainer from '../shared/ChartContainer'
import KPICard from '../shared/KPICard'
import { getGeneticaColor } from '../../lib/constants'

function fmt(v, dec = 2) {
  if (v === null || v === undefined) return '—'
  return Number(v).toFixed(dec)
}

function avg(rows, key) {
  const valid = rows.filter((r) => r[key] !== null && r[key] !== undefined)
  if (!valid.length) return null
  return valid.reduce((s, r) => s + Number(r[key]), 0) / valid.length
}

export default function ImpacteCostConversio({ productionData }) {
  const [preuPinso, setPreuPinso] = useState(0.24)
  const [sortKey, setSortKey] = useState('impacte')
  const [sortDir, setSortDir] = useState('desc')

  const avgConversio = useMemo(() => avg(productionData, 'conversio'), [productionData])

  const rows = useMemo(() => {
    if (avgConversio === null) return []
    return productionData
      .filter((r) => r.conversio !== null && r.pes_sortida !== null && r.pes_entrada !== null && r.caps_sortida)
      .map((r) => {
        const delta = Number(r.conversio) - avgConversio
        const kgGuanyats = (Number(r.pes_sortida) - Number(r.pes_entrada)) * Number(r.caps_sortida)
        const extraFeedKg = delta * kgGuanyats
        const impacte = extraFeedKg * preuPinso
        const desviu =
          r.desviu_viu !== 0 && r.desviu_viu != null
            ? Number(r.desviu_viu)
            : r.desviu_net != null
            ? Number(r.desviu_net)
            : null
        return {
          ...r,
          delta,
          extraFeedKg,
          impacte,
          desviu,
        }
      })
  }, [productionData, avgConversio, preuPinso])

  const sorted = useMemo(() => {
    return [...rows].sort((a, b) => {
      const va = a[sortKey] ?? 0
      const vb = b[sortKey] ?? 0
      return sortDir === 'desc' ? vb - va : va - vb
    })
  }, [rows, sortKey, sortDir])

  const totalImpacte = rows.reduce((s, r) => s + (r.impacte || 0), 0)
  const totalExtraFeed = rows.reduce((s, r) => s + (r.extraFeedKg || 0), 0)
  const lotsMillors = rows.filter((r) => r.delta < 0).length
  const lotsPitjors = rows.filter((r) => r.delta > 0).length

  function toggleSort(key) {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortKey(key); setSortDir('desc') }
  }

  const SortTh = ({ label, field, title }) => (
    <th
      title={title}
      className="px-3 py-2 text-left text-xs font-semibold text-slate-400 uppercase cursor-pointer hover:text-slate-200 whitespace-nowrap"
      onClick={() => toggleSort(field)}
    >
      {label} {sortKey === field ? (sortDir === 'desc' ? '↓' : '↑') : ''}
    </th>
  )

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Impacte Cost Conversió</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Impacte econòmic estimat de la conversió de cada lot respecte la mitja del període filtrat
          </p>
        </div>
        <div className="flex items-center gap-2 bg-slate-800 border border-slate-600 rounded-lg px-3 py-2">
          <label className="text-xs text-slate-400 whitespace-nowrap">Preu pinso ref.:</label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            value={preuPinso}
            onChange={(e) => setPreuPinso(Number(e.target.value) || 0.24)}
            className="w-16 bg-slate-700 border border-slate-600 text-slate-200 text-xs rounded px-2 py-0.5 text-right focus:outline-none focus:border-blue-500"
          />
          <span className="text-xs text-slate-400">€/kg</span>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          label="Impacte total estimat"
          value={totalImpacte}
          unit="€"
          subtitle={totalImpacte < 0 ? 'Estalvi vs. mitja' : 'Cost extra vs. mitja'}
          direction={totalImpacte < 0 ? 'higher-better' : 'lower-better'}
          size="lg"
        />
        <KPICard
          label="Extra/estalvi pinso"
          value={totalExtraFeed}
          unit="kg"
          subtitle="Tots els lots vs. mitja conversió"
        />
        <KPICard
          label="Conversió mitj. període"
          value={avgConversio}
          direction="lower-better"
          subtitle="Base de càlcul"
        />
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-4 flex flex-col gap-2">
          <p className="text-xs text-slate-400 uppercase tracking-wide font-medium">Lots per impacte</p>
          <div className="flex gap-3 mt-1">
            <div>
              <p className="text-2xl font-bold text-emerald-400">{lotsMillors}</p>
              <p className="text-xs text-slate-500">millors que mitja</p>
            </div>
            <div className="w-px bg-slate-700" />
            <div>
              <p className="text-2xl font-bold text-red-400">{lotsPitjors}</p>
              <p className="text-xs text-slate-500">pitjors que mitja</p>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
        <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
          <table className="w-full text-xs">
            <thead className="sticky top-0 bg-slate-900 z-10">
              <tr>
                <SortTh label="Codi" field="codi_original" />
                <SortTh label="Granja" field="nom_granja" />
                <SortTh label="Any" field="any_" />
                <SortTh label="Mes" field="mes_num" />
                <SortTh label="Genètica" field="genetica" />
                <SortTh label="Caps sort." field="caps_sortida" />
                <SortTh label="Conversió" field="conversio" title="Conversió del lot" />
                <SortTh label="Mitj." field="delta" title="Conversió mitja del període" />
                <SortTh label="Δ Conv." field="delta" title="Diferència respecte la mitja (+ = pitjor)" />
                <SortTh label="Extra pinso (kg)" field="extraFeedKg" title="Kg de pinso extra/estalviat vs. mitja de conversió" />
                <SortTh label="Impacte (€)" field="impacte" title="Impacte econòmic estimat = Δconversió × kg guanyats × preu pinso" />
                <th className="px-3 py-2 text-left text-xs font-semibold text-slate-300 uppercase whitespace-nowrap border-l border-slate-700">
                  Cost Carn
                </th>
                <th className="px-3 py-2 text-left text-xs font-semibold text-slate-300 uppercase whitespace-nowrap">
                  Desviu
                </th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((r) => {
                const isBetter = r.delta < 0
                const deltaColor = isBetter ? 'text-emerald-400' : r.delta > 0 ? 'text-red-400' : 'text-slate-400'
                const impacteColor = r.impacte < 0 ? 'text-emerald-400' : r.impacte > 0 ? 'text-red-400' : 'text-slate-400'
                const desviu = r.desviu

                return (
                  <tr key={r.id} className="border-t border-slate-700 hover:bg-slate-750 transition-colors">
                    <td className="px-3 py-2 font-mono text-slate-300">{r.codi_original}</td>
                    <td className="px-3 py-2 text-slate-300 whitespace-nowrap max-w-[140px] truncate">{r.nom_granja}</td>
                    <td className="px-3 py-2 text-slate-400">{r.any_}</td>
                    <td className="px-3 py-2 text-slate-400">{r.mes_nom}</td>
                    <td
                      className="px-3 py-2 font-medium text-xs"
                      style={{ color: getGeneticaColor(r.genetica) }}
                    >
                      {r.genetica || '—'}
                    </td>
                    <td className="px-3 py-2 text-right text-slate-300">{r.caps_sortida?.toLocaleString('ca-ES')}</td>
                    <td className="px-3 py-2 text-right font-mono text-slate-200">{fmt(r.conversio, 3)}</td>
                    <td className="px-3 py-2 text-right font-mono text-slate-500">{fmt(avgConversio, 3)}</td>
                    <td className={`px-3 py-2 text-right font-mono font-semibold ${deltaColor}`}>
                      {r.delta >= 0 ? '+' : ''}{fmt(r.delta, 3)}
                    </td>
                    <td className={`px-3 py-2 text-right font-mono ${r.extraFeedKg > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                      {r.extraFeedKg >= 0 ? '+' : ''}{fmt(r.extraFeedKg, 0)}
                    </td>
                    <td className={`px-3 py-2 text-right font-mono font-semibold ${impacteColor}`}>
                      {r.impacte >= 0 ? '+' : ''}{fmt(r.impacte, 2)}€
                    </td>
                    {/* Noves columnes */}
                    <td className="px-3 py-2 text-right font-mono text-slate-300 border-l border-slate-700">
                      {fmt(r.cost_carn, 3)}
                    </td>
                    <td className={`px-3 py-2 text-right font-mono ${desviu === null ? 'text-slate-600' : desviu >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {desviu !== null ? fmt(desviu, 2) : '—'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2 border-t border-slate-700 text-xs text-slate-500">
          Fórmula: Δconversió × (pes sortida − pes entrada) × caps sortida × preu pinso ref.
          · Desviu = <code className="text-slate-400">desviu_viu</code> si ≠ 0, sinó <code className="text-slate-400">desviu_net</code>
        </div>
      </div>
    </div>
  )
}
