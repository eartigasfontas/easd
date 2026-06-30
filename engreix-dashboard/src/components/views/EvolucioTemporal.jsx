import { useState, useMemo } from 'react'
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  Legend, AreaChart, Area, CartesianGrid,
} from 'recharts'
import ChartContainer from '../shared/ChartContainer'
import { getGeneticaColor } from '../../lib/constants'

const MONTH_ORDER = ['01-GEN','02-FEB','03-MAR','04-ABR','05-MAI','06-JUN','07-JUL','08-AGO','09-SET','10-OCT','11-NOV','12-DES']

function avgField(rows, key) {
  const valid = rows.filter((r) => r[key] !== null && r[key] !== undefined)
  if (!valid.length) return null
  return valid.reduce((s, r) => s + Number(r[key]), 0) / valid.length
}

function buildMonthlyByGenetica(data, key) {
  const map = {}
  data.forEach((r) => {
    const m = r.mes_nom
    const g = r.genetica || 'Sense classificar'
    if (!m) return
    if (!map[m]) map[m] = {}
    if (!map[m][g]) map[m][g] = []
    if (r[key] !== null && r[key] !== undefined) map[m][g].push(Number(r[key]))
  })
  return MONTH_ORDER.filter((m) => map[m]).map((m) => {
    const entry = { mes: m.slice(3) }
    Object.entries(map[m]).forEach(([g, vals]) => {
      entry[g] = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null
    })
    return entry
  })
}

function buildMonthlyTotal(data) {
  const map = {}
  data.forEach((r) => {
    const m = r.mes_nom
    if (!m) return
    map[m] = (map[m] || 0) + (Number(r.caps_sortida) || 0)
  })
  return MONTH_ORDER.filter((m) => map[m]).map((m) => ({ mes: m.slice(3), caps: map[m] }))
}

const tooltipStyle = { background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }
const tickStyle = { fill: '#94a3b8', fontSize: 11 }

export default function EvolucioTemporal({ productionData, allData }) {
  const anys = useMemo(() => [...new Set(allData.map((r) => r.any_))].sort((a, b) => b - a), [allData])
  const [yearA, setYearA] = useState(null)
  const [yearB, setYearB] = useState(null)

  const dataA = useMemo(() => {
    if (!yearA) return productionData
    return productionData.filter((r) => r.any_ === yearA)
  }, [productionData, yearA])

  const dataB = useMemo(() => {
    if (!yearB) return []
    return productionData.filter((r) => r.any_ === yearB)
  }, [productionData, yearB])

  const genetiques = useMemo(
    () => [...new Set(productionData.map((r) => r.genetica).filter(Boolean))].sort(),
    [productionData]
  )

  const conversioData = buildMonthlyByGenetica(dataA, 'conversio')
  const creixementData = buildMonthlyByGenetica(dataA, 'creixement')
  const capsData = buildMonthlyTotal(dataA)

  const conversioDataB = yearB ? buildMonthlyByGenetica(dataB, 'conversio') : []
  const creixementDataB = yearB ? buildMonthlyByGenetica(dataB, 'creixement') : []

  function GeneticaLines({ data }) {
    return genetiques.slice(0, 10).map((g) => (
      <Line
        key={g}
        type="monotone"
        dataKey={g}
        stroke={getGeneticaColor(g)}
        strokeWidth={1.5}
        dot={false}
        connectNulls
      />
    ))
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-xl font-bold text-slate-100">Evolució Temporal</h2>
        <div className="flex items-center gap-3">
          <label className="text-xs text-slate-400">Any A:</label>
          <select
            value={yearA || ''}
            onChange={(e) => setYearA(e.target.value ? Number(e.target.value) : null)}
            className="bg-slate-700 border border-slate-600 text-slate-200 text-xs rounded px-2 py-1"
          >
            <option value="">Tots</option>
            {anys.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <label className="text-xs text-slate-400">Any B (comparar):</label>
          <select
            value={yearB || ''}
            onChange={(e) => setYearB(e.target.value ? Number(e.target.value) : null)}
            className="bg-slate-700 border border-slate-600 text-slate-200 text-xs rounded px-2 py-1"
          >
            <option value="">—</option>
            {anys.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <ChartContainer title={`Conversió per mes per genètica${yearA ? ` · ${yearA}` : ''}`}>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={conversioData} margin={{ top: 4, right: 24, left: 0, bottom: 4 }}>
              <CartesianGrid stroke="#1e293b" vertical={false} />
              <XAxis dataKey="mes" tick={tickStyle} axisLine={false} tickLine={false} />
              <YAxis tick={tickStyle} axisLine={false} tickLine={false} width={40} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => v?.toFixed(3) ?? '—'} />
              <Legend formatter={(v) => <span style={{ color: '#94a3b8', fontSize: 11 }}>{v}</span>} />
              <GeneticaLines data={conversioData} />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>

        {yearB && conversioDataB.length > 0 && (
          <ChartContainer title={`Conversió per mes per genètica · ${yearB}`}>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={conversioDataB} margin={{ top: 4, right: 24, left: 0, bottom: 4 }}>
                <CartesianGrid stroke="#1e293b" vertical={false} />
                <XAxis dataKey="mes" tick={tickStyle} axisLine={false} tickLine={false} />
                <YAxis tick={tickStyle} axisLine={false} tickLine={false} width={40} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => v?.toFixed(3) ?? '—'} />
                <Legend formatter={(v) => <span style={{ color: '#94a3b8', fontSize: 11 }}>{v}</span>} />
                <GeneticaLines data={conversioDataB} />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        )}

        <ChartContainer title={`Creixement (g/dia) per mes per genètica${yearA ? ` · ${yearA}` : ''}`}>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={creixementData} margin={{ top: 4, right: 24, left: 0, bottom: 4 }}>
              <CartesianGrid stroke="#1e293b" vertical={false} />
              <XAxis dataKey="mes" tick={tickStyle} axisLine={false} tickLine={false} />
              <YAxis tick={tickStyle} axisLine={false} tickLine={false} width={50} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => v?.toFixed(1) ?? '—'} />
              <Legend formatter={(v) => <span style={{ color: '#94a3b8', fontSize: 11 }}>{v}</span>} />
              <GeneticaLines data={creixementData} />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>

        {yearB && creixementDataB.length > 0 && (
          <ChartContainer title={`Creixement (g/dia) per mes per genètica · ${yearB}`}>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={creixementDataB} margin={{ top: 4, right: 24, left: 0, bottom: 4 }}>
                <CartesianGrid stroke="#1e293b" vertical={false} />
                <XAxis dataKey="mes" tick={tickStyle} axisLine={false} tickLine={false} />
                <YAxis tick={tickStyle} axisLine={false} tickLine={false} width={50} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v) => v?.toFixed(1) ?? '—'} />
                <Legend formatter={(v) => <span style={{ color: '#94a3b8', fontSize: 11 }}>{v}</span>} />
                <GeneticaLines data={creixementDataB} />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        )}

        <ChartContainer title={`Caps sortida per mes (total)${yearA ? ` · ${yearA}` : ''}`}>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={capsData} margin={{ top: 4, right: 24, left: 0, bottom: 4 }}>
              <CartesianGrid stroke="#1e293b" vertical={false} />
              <XAxis dataKey="mes" tick={tickStyle} axisLine={false} tickLine={false} />
              <YAxis tick={tickStyle} axisLine={false} tickLine={false} width={50} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => v?.toLocaleString('ca-ES')} />
              <Area type="monotone" dataKey="caps" stroke="#3b82f6" fill="#1e3a5f" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>
    </div>
  )
}
