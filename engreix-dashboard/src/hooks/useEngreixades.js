import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { ENGREIXADES_COLUMNS } from '../lib/constants'

export function useEngreixades() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)

  const fetchAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    const { data: rows, error: err } = await supabase
      .from('engreixades')
      .select(ENGREIXADES_COLUMNS)
      .order('data_ini', { ascending: false })

    if (err) {
      setError(err.message)
    } else {
      setData(rows || [])
      setLastUpdated(new Date())
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchAll()

    const channel = supabase
      .channel('engreixades-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'engreixades' },
        () => {
          fetchAll()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [fetchAll])

  return { data, loading, error, refetch: fetchAll, lastUpdated }
}
