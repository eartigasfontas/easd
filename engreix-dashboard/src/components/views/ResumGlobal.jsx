import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import KPICard from '../shared/KPICard'
import ChartContainer from '../shared/ChartContainer'
import { getGeneticaColor } from '../../lib/constants'

function avg(arr, key) {
  const valid = arr.filter((r) => r[key] !== null && r[key] !== undefined)
  if (!valid.length) return null
  return valid.reduce((s, r) => s + Number(r[key]), 0) / valid.length
}

function sum(arr, key) {
  return arr.reduce((s, r) => s + (Number(r[key]) || 0), 0)
}

const MONTH_ORDER = ['01-GEN','02-FEB','03-MAR','04-ABR','05-MAI','06-JUN','07-JUL','08-AGO','09-SET','10-OCT','11-NOV','12-DES']

export default function ResumGlobal({ filteredData, productionData }) {
  const avgConversio = avg(productionData, 'conversio')
  const avgCreixement = avg(productionData, 'creixement')
  const avgBaixes = avg(productionData, 'per_baixes')
  const avgCostCarn = avg(productionData, 'cost_carn')
  const avgMedicaments = avg(productionData, 'medicaments')
  const avgEstada = avg(productionData, 'estada')
  const avgPesEntrada = avg(productionData, 'pes_entrada')
  const avgPesSortida = avg(productionData, 'pes_sortida')

  // Caps per month
  const monthMap = new Map()
  filteredData.forEach((r) => {
    const k = r.mes_nom
    if (!k) return
    monthMap.set(k, (monthMap.get(k) || 0) + (Number(r.caps_sortida) || 0))
  })
  const monthData = MONTH_ORDER
    .filter((m) => monthMap.has(m))
    .map((m) => ({ mes: m.slice(3), caps: monthMap.get(m) }))

  // Genetica donut
  const geneticaMap = new Map()
  filteredData.forEach((r) => {
    const g = r.genetica || 'Sense classificar'
    geneticaMap.set(g, (geneticaMap.get(g) || 0) + (Number(r.caps_sortida) || 0))
  })
  const donutData = [...geneticaMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name, value }))

  const totalCaps = sum(filteredData, 'caps_sortida')
  const totalLots = filteredData.length

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-100">Resum Global</h2>
        <p className="text-sm text-slate-400">
          {totalLots} lots · {totalCaps.toLocaleString('ca-ES')} caps sortida
        </p>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="Conversió (mitj.)" value={avgConversio} direction="lower-better" size="lg" subtitle="kg pinso / kg guany" />
        <KPICard label="Creixement (mitj.)" value={avgCreixement} unit="g/dia" direction="higher-better" size="lg" />
        <KPICard label="% Baixes (mitj.)" value={avgBaixes} unit="%" direction="lower-better" size="lg" />
        <KPICard label="Cost Carn (mitj.)" value={avgCostCarn} unit="€" direction="lower-better" size="lg" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartContainer title="Caps sortida per mes">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={monthData} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
              <XAxis dataKey="mes" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} width={50} />
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
                labelStyle={{ color: '#cbd5e1' }}
                itemStyle={{ color: '#60a5fa' }}
              />
              <Bar dataKey="caps" fill="#3b82f6" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>

        <ChartContainer title="Distribució caps sortida per genètica">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={donutData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                dataKey="value"
                nameKey="name"
              >
                {donutData.map((entry) => (
                  <Cell key={entry.name} fill={getGeneticaColor(entry.name)} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
                itemStyle={{ color: '#e2e8f0' }}
                formatter={(v) => v.toLocaleString('ca-ES')}
              />
              <Legend
                formatter={(value) => <span style={{ color: '#94a3b8', fontSize: 11 }}>{value}</span>}
                wrapperStyle={{ paddingTop: 8 }}
              />
            </PieChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="Medicaments (mitj.)" value={avgMedicaments} unit="€" />
        <KPICard label="Estada (mitj.)" value={avgEstada ? Math.round(avgEstada) : null} unit="dies" />
        <KPICard label="Pes entrada (mitj.)" value={avgPesEntrada} unit="kg" />
        <KPICard label="Pes sortida (mitj.)" value={avgPesSortida} unit="kg" />
      </div>
    </div>
  )
}
