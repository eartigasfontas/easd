$base = "C:\Users\analitica\Desktop\Projectes\engreix-dashboard\src"

# 1. Crea PrintReport.jsx
$printReport = @'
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

export default function PrintReport({ filteredData, productionData, onClose }) {
  const today = new Date().toLocaleDateString('ca-ES', { day: '2-digit', month: 'long', year: 'numeric' })
  const anysPresentats = [...new Set(filteredData.map((r) => r.any_))].sort().join(', ') || '—'
  const mesosPresentats = [...new Set(filteredData.map((r) => r.mes_nom).filter(Boolean))].sort().join(', ') || '—'
  const genetiquesPresentades = [...new Set(filteredData.map((r) => r.genetica).filter(Boolean))].sort().join(', ') || '—'
  const totalCaps = sum(filteredData, 'caps_sortida')
  const totalLots = filteredData.length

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

  const geneticaMap = new Map()
  productionData.forEach((r) => {
    const g = r.genetica || 'Sense classificar'
    if (!geneticaMap.has(g)) geneticaMap.set(g, [])
    geneticaMap.get(g).push(r)
  })
  const perGenetica = [...geneticaMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([gen, rows]) => ({
      gen, n: rows.length,
      caps: sum(rows, 'caps_sortida'),
      conversio: avg(rows, 'conversio'),
      creixement: avg(rows, 'creixement'),
      per_baixes: avg(rows, 'per_baixes'),
      pes_sortida: avg(rows, 'pes_sortida'),
      estada: avg(rows, 'estada'),
      cost_carn: avg(rows, 'cost_carn'),
      medicaments: avg(rows, 'medicaments'),
    }))

  const lots = [...filteredData].sort((a, b) => {
    const ga = a.genetica || '', gb = b.genetica || ''
    if (ga !== gb) return ga.localeCompare(gb)
    return (a.data_ini || '').localeCompare(b.data_ini || '')
  })

  const noprint = { position:'fixed', top:16, right:16, zIndex:9999, display:'flex', gap:8 }
  const btnPrint = { padding:'8px 16px', background:'#2563eb', color:'white', border:'none', borderRadius:8, fontWeight:600, cursor:'pointer', fontSize:14 }
  const btnClose = { padding:'8px 16px', background:'#475569', color:'white', border:'none', borderRadius:8, cursor:'pointer', fontSize:14 }
  const wrap = { background:'white', color:'#111', minHeight:'100vh', padding:'32px 40px', maxWidth:900, margin:'0 auto', fontFamily:'system-ui,sans-serif', fontSize:12 }
  const th = { border:'1px solid #cbd5e1', padding:'5px 8px', fontWeight:600, background:'#f1f5f9' }
  const td = { border:'1px solid #cbd5e1', padding:'4px 8px' }

  return (
    <>
      <div style={noprint} className="no-print">
        <button style={btnPrint} onClick={() => window.print()}>🖨 Imprimir / Desar PDF</button>
        <button style={btnClose} onClick={onClose}>✕ Tancar</button>
      </div>
      <div style={wrap}>
        <div style={{ borderBottom:'2px solid #1e293b', paddingBottom:16, marginBottom:24, display:'flex', justifyContent:'space-between' }}>
          <div>
            <h1 style={{ margin:0, fontSize:22, fontWeight:700 }}>Estadístiques Engreixades</h1>
            <p style={{ margin:'4px 0 0', color:'#64748b', fontSize:11 }}>Any: {anysPresentats} · Mesos: {mesosPresentats} · Genètiques: {genetiquesPresentades}</p>
          </div>
          <div style={{ textAlign:'right', color:'#94a3b8', fontSize:11 }}>
            <div>{today}</div>
            <div>{totalLots} lots · {totalCaps.toLocaleString('ca-ES')} caps sortida</div>
          </div>
        </div>

        <section style={{ marginBottom:28 }}>
          <h2 style={{ fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', color:'#475569', borderBottom:'1px solid #e2e8f0', paddingBottom:4, marginBottom:12 }}>Resum Global</h2>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:10 }}>
            {[
              { label:'Conversió (mitj.)', value:fmt(kpis.conversio,3), note:'menor = millor' },
              { label:'Creixement (mitj.)', value:kpis.creixement?`${fmt(kpis.creixement,1)} g/d`:'—', note:'major = millor' },
              { label:'% Baixes (mitj.)', value:kpis.per_baixes?`${fmt(kpis.per_baixes,2)}%`:'—', note:'menor = millor' },
              { label:'Cost Carn (mitj.)', value:kpis.cost_carn?`${fmt(kpis.cost_carn,3)} €`:'—', note:'' },
              { label:'Pes entrada (mitj.)', value:kpis.pes_entrada?`${fmt(kpis.pes_entrada,1)} kg`:'—', note:'' },
              { label:'Pes sortida (mitj.)', value:kpis.pes_sortida?`${fmt(kpis.pes_sortida,1)} kg`:'—', note:'' },
              { label:'Estada (mitj.)', value:kpis.estada?`${Math.round(kpis.estada)} dies`:'—', note:'' },
              { label:'Medicaments (mitj.)', value:kpis.medicaments?`${fmt(kpis.medicaments,2)} €`:'—', note:'' },
            ].map((k) => (
              <div key={k.label} style={{ border:'1px solid #e2e8f0', borderRadius:6, padding:'8px 10px' }}>
                <div style={{ color:'#64748b', fontSize:10 }}>{k.label}</div>
                <div style={{ fontSize:18, fontWeight:700, lineHeight:1, marginTop:2 }}>{k.value}</div>
                {k.note && <div style={{ color:'#94a3b8', fontSize:10, fontStyle:'italic' }}>{k.note}</div>}
              </div>
            ))}
          </div>
        </section>

        {perGenetica.length > 0 && (
          <section style={{ marginBottom:28 }}>
            <h2 style={{ fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', color:'#475569', borderBottom:'1px solid #e2e8f0', paddingBottom:4, marginBottom:12 }}>Resum per Genètica</h2>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:11 }}>
              <thead>
                <tr>{['Genètica','Lots','Caps sort.','Conversió','Creix. g/d','% Baixes','Pes sort.','Estada','Cost carn','Medic.'].map((h) => (
                  <th key={h} style={{ ...th, textAlign: h==='Genètica'?'left':'right' }}>{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {perGenetica.map((r,i) => (
                  <tr key={r.gen} style={{ background: i%2===0?'white':'#f8fafc' }}>
                    <td style={{ ...td, fontWeight:600 }}>{r.gen}</td>
                    <td style={{ ...td, textAlign:'right' }}>{r.n}</td>
                    <td style={{ ...td, textAlign:'right' }}>{r.caps.toLocaleString('ca-ES')}</td>
                    <td style={{ ...td, textAlign:'right' }}>{fmt(r.conversio,3)}</td>
                    <td style={{ ...td, textAlign:'right' }}>{fmt(r.creixement,1)}</td>
                    <td style={{ ...td, textAlign:'right' }}>{fmt(r.per_baixes,2)}%</td>
                    <td style={{ ...td, textAlign:'right' }}>{fmt(r.pes_sortida,1)} kg</td>
                    <td style={{ ...td, textAlign:'right' }}>{r.estada?Math.round(r.estada):'—'}d</td>
                    <td style={{ ...td, textAlign:'right' }}>{fmt(r.cost_carn,3)}</td>
                    <td style={{ ...td, textAlign:'right' }}>{fmt(r.medicaments,2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        <section>
          <h2 style={{ fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', color:'#475569', borderBottom:'1px solid #e2e8f0', paddingBottom:4, marginBottom:12 }}>Detall per Lot</h2>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:10 }}>
            <thead>
              <tr>{['Codi','Granja','Gen.','Any','Mes','Caps','Conv.','Creix.','% Bx.','Pes sort.','Estada'].map((h) => (
                <th key={h} style={{ ...th, textAlign:['Codi','Granja','Gen.','Mes'].includes(h)?'left':'right' }}>{h}</th>
              ))}</tr>
            </thead>
            <tbody>
              {lots.map((r,i) => {
                const rep = isReproductora(r)
                return (
                  <tr key={r.id} style={{ background: i%2===0?'white':'#f8fafc' }}>
                    <td style={{ ...td, fontFamily:'monospace' }}>{r.codi_original}</td>
                    <td style={{ ...td, maxWidth:100, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{r.nom_granja}</td>
                    <td style={{ ...td, fontWeight:600 }}>{r.genetica||'—'}</td>
                    <td style={{ ...td, textAlign:'right' }}>{r.any_}</td>
                    <td style={td}>{r.mes_nom}</td>
                    <td style={{ ...td, textAlign:'right' }}>{r.caps_sortida?.toLocaleString('ca-ES')}</td>
                    <td style={{ ...td, textAlign:'right' }}>{rep?'—':fmt(r.conversio,3)}</td>
                    <td style={{ ...td, textAlign:'right' }}>{rep?'—':fmt(r.creixement,1)}</td>
                    <td style={{ ...td, textAlign:'right' }}>{rep?'—':`${fmt(r.per_baixes,2)}%`}</td>
                    <td style={{ ...td, textAlign:'right' }}>{rep?'—':`${fmt(r.pes_sortida,1)} kg`}</td>
                    <td style={{ ...td, textAlign:'right' }}>{rep?'—':(r.estada?`${r.estada}d`:'—')}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </section>

        <div style={{ marginTop:24, paddingTop:12, borderTop:'1px solid #e2e8f0', display:'flex', justifyContent:'space-between', color:'#94a3b8', fontSize:10 }}>
          <span>Engreix Dashboard · {today}</span>
          <span>{totalLots} lots · {totalCaps.toLocaleString('ca-ES')} caps sortida</span>
        </div>
      </div>
    </>
  )
}
'@
Set-Content -Path "$base\components\views\PrintReport.jsx" -Value $printReport -Encoding UTF8

# 2. Patch App.jsx
$app = Get-Content "$base\App.jsx" -Raw
$app = $app -replace "import ImpacteCostConversio", "import { useState } from 'react';`r`nimport PrintReport from './components/views/PrintReport';`r`nimport ImpacteCostConversio"
$app = $app -replace "if \(loading\) return <LoadingScreen />;", "const [printing, setPrinting] = useState(false);`r`n  if (printing) return <PrintReport filteredData={filteredData} productionData={displayData} onClose={() => setPrinting(false)} />;`r`n  if (loading) return <LoadingScreen />;"
$app = $app -replace "lastEventAt=\{lastEventAt\}", "lastEventAt={lastEventAt}`r`n        onPrint={() => setPrinting(true)}"
Set-Content -Path "$base\App.jsx" -Value $app -Encoding UTF8

# 3. Patch Sidebar.jsx
$sidebar = Get-Content "$base\components\layout\Sidebar.jsx" -Raw
$sidebar = $sidebar -replace "lastEventAt \}", "lastEventAt, onPrint }"
$sidebar = $sidebar -replace "(<RefreshButton)", "<button onClick={onPrint} style={{width:'100%',padding:'8px 0',marginBottom:8,background:'#059669',color:'white',border:'none',borderRadius:8,fontWeight:600,cursor:'pointer',fontSize:13}}>Imprimir / PDF</button>`r`n        `$1"
Set-Content -Path "$base\components\layout\Sidebar.jsx" -Value $sidebar -Encoding UTF8

Write-Host "✅ Fet! Refresca el navegador (localhost:5174)" -ForegroundColor Green
