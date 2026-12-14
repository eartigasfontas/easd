import { useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Sidebar from './components/layout/Sidebar'
import ResumGlobal from './components/views/ResumGlobal'
import ComparativaGenetiques from './components/views/ComparativaGenetiques'
import EvolucioTemporal from './components/views/EvolucioTemporal'
import VistaGranja from './components/views/VistaGranja'
import DetallEngreixades from './components/views/DetallEngreixades'
import ImpacteCostConversio from './components/views/ImpacteCostConversio'
import PrintReport from './components/views/PrintReport'
import { useEngreixades } from './hooks/useEngreixades'
import { useFilters } from './hooks/useFilters'

function LoadingScreen() {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center space-y-3">
        <svg className="animate-spin w-10 h-10 text-blue-500 mx-auto" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z" />
        </svg>
        <p className="text-slate-400 text-sm">Carregant dades d'engreixades…</p>
      </div>
    </div>
  )
}

function ErrorScreen({ message }) {
  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center space-y-2 max-w-md">
        <p className="text-red-400 font-semibold">Error carregant dades</p>
        <p className="text-slate-400 text-sm font-mono">{message}</p>
      </div>
    </div>
  )
}

function Dashboard({ data, loading, error, lastUpdated }) {
  const { filters, filterOptions, filteredData, productionData, toggleFilter, setGranja, resetFilters } = useFilters(data)
  const [printing, setPrinting] = useState(false)

  if (loading && !data.length) return <LoadingScreen />
  if (error && !data.length) return <ErrorScreen message={error} />

  if (printing) {
    return (
      <PrintReport
        filteredData={filteredData}
        productionData={productionData}
        filters={filters}
        filterOptions={filterOptions}
        onClose={() => setPrinting(false)}
      />
    )
  }

  return (
    <div className="flex flex-1 min-h-screen">
      <Sidebar
        filterOptions={filterOptions}
        filters={filters}
        toggleFilter={toggleFilter}
        setGranja={setGranja}
        resetFilters={resetFilters}
        lastUpdated={lastUpdated}
        onPrint={() => setPrinting(true)}
      />
      <main className="flex-1 overflow-y-auto bg-slate-950 min-h-screen">
        {loading && (
          <div className="bg-blue-900/30 border-b border-blue-700/50 px-4 py-1.5 text-xs text-blue-300 text-center">
            Actualitzant…
          </div>
        )}
        <Routes>
          <Route path="/" element={<ResumGlobal filteredData={filteredData} productionData={productionData} />} />
          <Route path="/genetiques" element={<ComparativaGenetiques productionData={productionData} />} />
          <Route path="/evolucio" element={<EvolucioTemporal productionData={productionData} allData={data} />} />
          <Route path="/granja" element={<VistaGranja filteredData={filteredData} filterOptions={filterOptions} />} />
          <Route path="/detall" element={<DetallEngreixades filteredData={filteredData} />} />
          <Route path="/impacte-conversio" element={<ImpacteCostConversio productionData={productionData} />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  const { data, loading, error, lastUpdated } = useEngreixades()

  return (
    <BrowserRouter>
      <Dashboard data={data} loading={loading} error={error} lastUpdated={lastUpdated} />
    </BrowserRouter>
  )
}
