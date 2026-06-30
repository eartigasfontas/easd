import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, Cell,
  ScatterChart, Scatter, CartesianGrid,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
} from 'recharts'
import ChartContainer from '../shared/ChartContainer'
import { getGeneticaColor } from '../../lib/constants'

function groupByGenetica(data) {
  const map = new Map()
  data.forEach((r) => {
    const g = r.genetica || 'Sense classificar'
    if (!map.has(g)) map.set(g, [])
    map.get(g).push(r)
  })
  return map
}

function avgField(rows, key) {
  const valid = rows.filter((r) => r[key] !== null && r[key] !== undefined)
  if (!valid.length) return null
  return valid.reduce((s, r) => s + Number(r[key]), 0) / valid.length
}

function normalize(value, min, max) {
  if (max === min) return 50
  return Math.round(((value - min) / (max - min)) * 100)
}

const RADAR_METRICS = [
  { key: 'conversio', label: 'Conversió', lowerBetter: true },
  { key: 'creixement', label: 'Creixement', lowerBetter: false },
  { key: 'per_baixes', label: '% Baixes', lowerBetter: true },
  { key: 'pes_sortida', label: 'Pes Sortida', lowerBetter: false },
  { key: 'estada', label: 'Estada', lowerBetter: true },
]

export default function ComparativaGenetiques({ productionData }) {
  const grouped = groupByGenetica(productionData)
  const genetiques = [...grouped.keys()].sort()

  const summaryByGenetica = genetiques.map((g) => {
    const rows = grouped.get(g)
    return {
      genetica: g,
      conversio: avgField(rows, 'conversio'),
      creixement: avgField(rows, 'creixement'),
      per_baixes: avgField(rows, 'per_baixes'),
      pes_sortida: avgField(rows, 'pes_sortida'),
      estada: avgField(rows, 'estada'),
      n: rows.length,
    }
  }).filter((r) => r.n > 0)

  // Radar normalization
  const radarData = RADAR_METRICS.map(({ key, label, lowerBetter }) => {
    const vals = summaryByGenetica.map((r) => r[key]).filter((v) => v !== null)
    const min = Math.min(...vals)
    const max = Math.max(...vals)
    const entry = { metric: label }
    summaryByGenetica.forEach((r) => {
      if (r[key] === null) { entry[r.genetica] = 0; return }
      const norm = normalize(r[key], min, max)
      entry[r.genetica] = lowerBetter ? 100 - norm : norm
    })
    return entry
  })

  // Scatter data
  const scatterPoints = productionData
    .filter((r) => r.conversio !== null && r.creixement !== null)
    .map((r) => ({ x: Number(r.conversio), y: Number(r.creixement), genetica: r.genetica || 'Sense classificar' }))

  const tooltipStyle = { background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }
  const tickStyle = { fill: '#94a3b8', fontSize: 11 }

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-xl font-bold text-slate-100">Comparativa Genètiques</h2>

      {/* Grouped bars */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {[
          { key: 'conversio', label: 'Conversió per genètica', note: 'menor = millor' },
          { key: 'creixement', label: 'Creixement per genètica (g/dia)', note: 'major = millor' },
          { key: 'per_baixes', label: '% Baixes per genètica', note: 'menor = millor' },
        ].map(({ key, label, note }) => (
          <ChartContainer key={key} title={`${label} · ${note}`}>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart
                data={summaryByGenetica.filter((r) => r[key] !== null)}
                margin={{ top: 4, right: 8, left: 0, bottom: 40 }}
              >
                <XAxis dataKey="genetica" tick={{ ...tickStyle, fontSize: 10 }} angle={-35} textAnchor="end" axisLine={false} tickLine={false} />
                <YAxis tick={tickStyle} axisLine={false} tickLine={false} width={40} />
                <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: '#e2e8f0' }} formatter={(v) => v?.toFixed(3) ?? '—'} />
                <Bar dataKey={key} radius={[3, 3, 0, 0]}>
                  {summaryByGenetica.filter((r) => r[key] !== null).map((entry) => (
                    <Cell key={entry.genetica} fill={getGeneticaColor(entry.genetica)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        ))}
      </div>

      {/* Radar + Scatter */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartContainer title="Radar comparatiu per genètica (0-100, major = millor)">
          <ResponsiveContainer width="100%" height={320}>
            <RadarChart data={radarData} margin={{ top: 8, right: 16, left: 16, bottom: 8 }}>
              <PolarGrid stroke="#334155" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              {genetiques.slice(0, 8).map((g) => (
                <Radar
                  key={g}
                  name={g}
                  dataKey={g}
                  stroke={getGeneticaColor(g)}
                  fill={getGeneticaColor(g)}
                  fillOpacity={0.08}
                  strokeWidth={1.5}
                />
              ))}
              <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: '#e2e8f0' }} />
              <Legend formatter={(v) => <span style={{ color: '#94a3b8', fontSize: 11 }}>{v}</span>} />
            </RadarChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer title="Scatter: conversió vs creixement per lot">
          <ResponsiveContainer width="100%" height={320}>
            <ScatterChart margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid stroke="#1e293b" />
              <XAxis type="number" dataKey="x" name="Conversió" tick={tickStyle} axisLine={false} tickLine={false} label={{ value: 'Conversió', position: 'insideBottom', offset: -2, fill: '#64748b', fontSize: 11 }} />
              <YAxis type="number" dataKey="y" name="Creixement" tick={tickStyle} axisLine={false} tickLine={false} width={50} label={{ value: 'g/dia', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 11 }} />
              <Tooltip
                contentStyle={tooltipStyle}
                cursor={{ fill: 'transparent' }}
                formatter={(v, name) => [v?.toFixed(2), name]}
              />
              {genetiques.map((g) => (
                <Scatter
                  key={g}
                  name={g}
                  data={scatterPoints.filter((p) => p.genetica === g)}
                  fill={getGeneticaColor(g)}
                  fillOpacity={0.75}
                  r={3}
                />
              ))}
              <Legend formatter={(v) => <span style={{ color: '#94a3b8', fontSize: 11 }}>{v}</span>} />
            </ScatterChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>
    </div>
  )
}
