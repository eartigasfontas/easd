import { useState } from 'react'
import { WEBHOOK_URL } from '../../lib/constants'

export default function RefreshButton() {
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState(null)

  async function handleRefresh() {
    setLoading(true)
    setStatus(null)
    try {
      await fetch(WEBHOOK_URL, { method: 'POST' })
      setStatus('triggered')
    } catch {
      setStatus('error')
    } finally {
      setLoading(false)
      setTimeout(() => setStatus(null), 4000)
    }
  }

  return (
    <button
      onClick={handleRefresh}
      disabled={loading}
      className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium bg-slate-700 hover:bg-slate-600 border border-slate-600 text-slate-200 disabled:opacity-50 transition-colors"
    >
      {loading ? (
        <>
          <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z" />
          </svg>
          Sincronitzant…
        </>
      ) : (
        <>
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          {status === 'triggered' ? 'Triggeritzat!' : status === 'error' ? 'Error' : 'Actualitzar dades'}
        </>
      )}
    </button>
  )
}
