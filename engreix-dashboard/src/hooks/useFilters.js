import { useState, useMemo } from 'react'
import { isReproductora } from '../lib/constants'

const initialFilters = {
  anys: [],
  mesos: [],
  genetiques: [],
  granja: '',
}

export function useFilters(data) {
  const [filters, setFilters] = useState(initialFilters)

  const filterOptions = useMemo(() => {
    const anys = [...new Set(data.map((r) => r.any_))].sort((a, b) => b - a)
    const mesSet = new Map()
    data.forEach((r) => {
      if (!mesSet.has(r.mes_num)) mesSet.set(r.mes_num, r.mes_nom)
    })
    const mesos = [...mesSet.entries()].sort((a, b) => a[0] - b[0]).map(([num, nom]) => ({ num, nom }))
    const genetiques = [...new Set(data.map((r) => r.genetica).filter(Boolean))].sort()
    const granjaMap = new Map()
    data.forEach((r) => {
      if (!granjaMap.has(r.codi_granja)) granjaMap.set(r.codi_granja, r.nom_granja)
    })
    const granjes = [...granjaMap.entries()].sort((a, b) => a[1].localeCompare(b[1])).map(([codi, nom]) => ({ codi, nom }))

    return { anys, mesos, genetiques, granjes }
  }, [data])

  const filteredData = useMemo(() => {
    return data.filter((row) => {
      if (filters.anys.length > 0 && !filters.anys.includes(row.any_)) return false
      if (filters.mesos.length > 0 && !filters.mesos.includes(row.mes_num)) return false
      if (filters.genetiques.length > 0 && !filters.genetiques.includes(row.genetica)) return false
      if (filters.granja && row.codi_granja !== filters.granja) return false
      return true
    })
  }, [data, filters])

  const productionData = useMemo(
    () => filteredData.filter((r) => !isReproductora(r)),
    [filteredData]
  )

  function toggleFilter(key, value) {
    setFilters((prev) => {
      const current = prev[key]
      const updated = current.includes(value) ? current.filter((v) => v !== value) : [...current, value]
      return { ...prev, [key]: updated }
    })
  }

  function setGranja(value) {
    setFilters((prev) => ({ ...prev, granja: value }))
  }

  function resetFilters() {
    setFilters(initialFilters)
  }

  return { filters, filterOptions, filteredData, productionData, toggleFilter, setGranja, resetFilters }
}
