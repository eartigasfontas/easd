import { useMemo } from 'react'
import { isReproductora } from '../../lib/constants'

function avg(rows, key) {
  const valid = rows.filter((r) => r[key] !== null && r[key] !== undefined)
  if (!valid.length) return null
  return valid.reduce((s, r) => s + Number(r[key]), 0) / valid.length
}

function fmt(v, dec = 2) {
  if (v === null || v === undefined) return '—'
  return Number(v).toFixed(dec)
}

function sum(rows, key) {
  return rows.reduce((s, r) => s + (Number(r[key]) || 0), 0)
}

export default function PrintReport({ filteredData, productionData, filters, filterOptions, onClose }) {
  const { anys, mesos, genetiques: genetiquesOpts } = filterOptions

  // Resum de filtres actius
  const filterDesc = useMemo(() => {
    const parts = []
    if (filters.anys.length) parts.push(`Any: ${filters.anys.join(', ')}`)
    else parts.push('Tots els anys')
    if (filters.mesos.length) {
      const noms = mesos.filter((m) => filters.mesos.includes(m.num)).map((m) => m.nom)
      parts.push(`Mesos: ${noms.join(', ')}`)
    } else parts.push('Tots els mesos')
    if (filters.genetiques.length) parts.push(`Genètica: ${filters.genetiques.join(', ')}`)
    else parts.push('Totes les genètiques')
    if (filters.granja) {
      const g = filterOptions.granjes.find((x) => x.codi === filters.granja)
      parts.push(`Granja: ${g ? g.nom : filters.granja}`)
    }
    return parts.join(' · ')
  }, [filters, filterOptions, mesos])

  // KPIs globals
  const kpis = {
    conversio: avg(productionData, 'conversio'),
    creixement: avg(productionData, 'creixement'),
    per_baixes: avg(productionData, 'per_baixes'),
    cost_carn: avg(productionData, 'cost_carn'),
    estada: avg(productionData, 'estada'),
    pes_entrada: avg(productionData, 'pes_entrada'),
    pes_sortida: avg(productionData, 'pes_sortida'),
    medicaments: avg(productionData, 'medicaments'),
  }
  const totalCaps = sum(filteredData, 'caps_sortida')
  const totalLots = filteredData.length

  // Resum per genètica
  const geneticaMap = new Map()
  productionData.forEach((r) => {
    const g = r.genetica || 'Sense classificar'
    if (!geneticaMap.has(g)) geneticaMap.set(g, [])
    geneticaMap.get(g).push(r)
  })
  const perGenetica = [...geneticaMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([gen, rows]) => ({
      gen,
      n: rows.length,
      caps: sum(rows, 'caps_sortida'),
      conversio: avg(rows, 'conversio'),
      creixement: avg(rows, 'creixement'),
      per_baixes: avg(rows, 'per_baixes'),
      pes_sortida: avg(rows, 'pes_sortida'),
      estada: avg(rows, 'estada'),
      cost_carn: avg(rows, 'cost_carn'),
      medicaments: avg(rows, 'medicaments'),
    }))

  // Lots individuals ordenats per genètica i data
  const lots = [...filteredData].sort((a, b) => {
    const ga = a.genetica || ''
    const gb = b.genetica || ''
    if (ga !== gb) return ga.localeCompare(gb)
    return (a.data_ini || '').localeCompare(b.data_ini || '')
  })

  const today = new Date().toLocaleDateString('ca-ES', { day: '2-digit', month: 'long', year: 'numeric' })

  function handlePrint() {
    window.print()
  }

  return (
    <>
      {/* Botons no imprimibles */}
      <div className="no-print fixed top-4 right-4 z-50 flex gap-2">
        <button
          onClick={handlePrint}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-lg shadow-lg"
        >
          🖨 Imprimir / Desar PDF
        </button>
        <button
          onClick={onClose}
          className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 text-sm font-medium rounded-lg shadow-lg"
        >
          ✕ Tancar
        </button>
      </div>

      {/* Contingut imprimible */}
      <div className="print-report bg-white text-gray-900 min-h-screen p-8 max-w-[210mm] mx-auto">

        {/* Capçalera */}
        <div className="border-b-2 border-gray-800 pb-4 mb-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Estadístiques Engreixades</h1>
              <p className="text-sm text-gray-600 mt-1">{filterDesc}</p>
            </div>
            <div className="text-right text-sm text-gray-500">
              <p>{today}</p>
              <p>{totalLots} lots · {totalCaps.toLocaleString('ca-ES')} caps sortida</p>
            </div>
          </div>
        </div>

        {/* KPIs globals */}
        <section className="mb-8">
          <h2 className="text-base font-bold text-gray-800 uppercase tracking-wide mb-3 border-b border-gray-200 pb-1">
            Resum Global del Període
          </h2>
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: 'Conversió (mitj.)', value: fmt(kpis.conversio, 3), note: 'menor = millor' },
              { label: 'Creixement (mitj.)', value: kpis.creixement ? `${fmt(kpis.creixement, 1)} g/d` : '—', note: 'major = millor' },
              { label: '% Baixes (mitj.)', value: kpis.per_baixes ? `${fmt(kpis.per_baixes, 2)}%` : '—', note: 'menor = millor' },
              { label: 'Cost Carn (mitj.)', value: kpis.cost_carn ? `${fmt(kpis.cost_carn, 3)} €` : '—', note: '' },
              { label: 'Pes entrada (mitj.)', value: kpis.pes_entrada ? `${fmt(kpis.pes_entrada, 1)} kg` : '—', note: '' },
              { label: 'Pes sortida (mitj.)', value: kpis.pes_sortida ? `${fmt(kpis.pes_sortida, 1)} kg` : '—', note: '' },
              { label: 'Estada (mitj.)', value: kpis.estada ? `${Math.round(kpis.estada)} dies` : '—', note: '' },
              { label: 'Medicaments (mitj.)', value: kpis.medicaments ? `${fmt(kpis.medicaments, 2)} €` : '—', note: '' },
            ].map((k) => (
              <div key={k.label} className="border border-gray-200 rounded p-2">
                <p className="text-xs text-gray-500 leading-tight">{k.label}</p>
                <p className="text-lg font-bold text-gray-900 leading-tight mt-0.5">{k.value}</p>
                {k.note && <p className="text-xs text-gray-400 italic">{k.note}</p>}
              </div>
            ))}
          </div>
        </section>

        {/* Taula per genètica */}
        {perGenetica.length > 0 && (
          <section className="mb-8">
            <h2 className="text-base font-bold text-gray-800 uppercase tracking-wide mb-3 border-b border-gray-200 pb-1">
              Resum per Genètica
            </h2>
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-300 px-2 py-1.5 text-left font-semibold">Genètica</th>
                  <th className="border border-gray-300 px-2 py-1.5 text-right font-semibold">Lots</th>
                  <th className="border border-gray-300 px-2 py-1.5 text-right font-semibold">Caps sort.</th>
                  <th className="border border-gray-300 px-2 py-1.5 text-right font-semibold">Conversió</th>
                  <th className="border border-gray-300 px-2 py-1.5 text-right font-semibold">Creix. g/d</th>
                  <th className="border border-gray-300 px-2 py-1.5 text-right font-semibold">% Baixes</th>
                  <th className="border border-gray-300 px-2 py-1.5 text-right font-semibold">Pes sort.</th>
                  <th className="border border-gray-300 px-2 py-1.5 text-right font-semibold">Estada</th>
                  <th className="border border-gray-300 px-2 py-1.5 text-right font-semibold">Cost carn</th>
                </tr>
              </thead>
              <tbody>
                {perGenetica.map((r, i) => (
                  <tr key={r.gen} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="border border-gray-300 px-2 py-1 font-semibold">{r.gen}</td>
                    <td className="border border-gray-300 px-2 py-1 text-right">{r.n}</td>
                    <td className="border border-gray-300 px-2 py-1 text-right">{r.caps.toLocaleString('ca-ES')}</td>
                    <td className="border border-gray-300 px-2 py-1 text-right">{fmt(r.conversio, 3)}</td>
                    <td className="border border-gray-300 px-2 py-1 text-right">{fmt(r.creixement, 1)}</td>
                    <td className="border border-gray-300 px-2 py-1 text-right">{fmt(r.per_baixes, 2)}%</td>
                    <td className="border border-gray-300 px-2 py-1 text-right">{fmt(r.pes_sortida, 1)} kg</td>
                    <td className="border border-gray-300 px-2 py-1 text-right">{r.estada ? Math.round(r.estada) : '—'} d</td>
                    <td className="border border-gray-300 px-2 py-1 text-right">{fmt(r.cost_carn, 3)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {/* Taula de lots individuals */}
        <section>
          <h2 className="text-base font-bold text-gray-800 uppercase tracking-wide mb-3 border-b border-gray-200 pb-1">
            Detall per Lot
          </h2>
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-300 px-2 py-1.5 text-left font-semibold">Codi</th>
                <th className="border border-gray-300 px-2 py-1.5 text-left font-semibold">Granja</th>
                <th className="border border-gray-300 px-2 py-1.5 text-left font-semibold">Gen.</th>
                <th className="border border-gray-300 px-2 py-1.5 text-right font-semibold">Any</th>
                <th className="border border-gray-300 px-2 py-1.5 text-left font-semibold">Mes</th>
                <th className="border border-gray-300 px-2 py-1.5 text-right font-semibold">Caps</th>
                <th className="border border-gray-300 px-2 py-1.5 text-right font-semibold">Conv.</th>
                <th className="border border-gray-300 px-2 py-1.5 text-right font-semibold">Creix.</th>
                <th className="border border-gray-300 px-2 py-1.5 text-right font-semibold">% Bx.</th>
                <th className="border border-gray-300 px-2 py-1.5 text-right font-semibold">Pes sort.</th>
                <th className="border border-gray-300 px-2 py-1.5 text-right font-semibold">Estada</th>
              </tr>
            </thead>
            <tbody>
              {lots.map((r, i) => {
                const reprod = isReproductora(r)
                return (
                  <tr key={r.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="border border-gray-300 px-2 py-1 font-mono text-xs">{r.codi_original}</td>
                    <td className="border border-gray-300 px-2 py-1 text-xs max-w-[100px] truncate">{r.nom_granja}</td>
                    <td className="border border-gray-300 px-2 py-1 font-semibold">{r.genetica || '—'}</td>
                    <td className="border border-gray-300 px-2 py-1 text-right">{r.any_}</td>
                    <td className="border border-gray-300 px-2 py-1">{r.mes_nom}</td>
                    <td className="border border-gray-300 px-2 py-1 text-right">{r.caps_sortida?.toLocaleString('ca-ES')}</td>
                    <td className="border border-gray-300 px-2 py-1 text-right">{reprod ? '—' : fmt(r.conversio, 3)}</td>
                    <td className="border border-gray-300 px-2 py-1 text-right">{reprod ? '—' : fmt(r.creixement, 1)}</td>
                    <td className="border border-gray-300 px-2 py-1 text-right">{reprod ? '—' : `${fmt(r.per_baixes, 2)}%`}</td>
                    <td className="border border-gray-300 px-2 py-1 text-right">{reprod ? '—' : `${fmt(r.pes_sortida, 1)} kg`}</td>
                    <td className="border border-gray-300 px-2 py-1 text-right">{reprod ? '—' : (r.estada ? `${r.estada}d` : '—')}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </section>

        {/* Peu de pàgina */}
        <div className="mt-8 pt-4 border-t border-gray-200 text-xs text-gray-400 flex justify-between">
          <span>Engreix Dashboard · {today}</span>
          <span>{filterDesc}</span>
        </div>
      </div>
    </>
  )
}
