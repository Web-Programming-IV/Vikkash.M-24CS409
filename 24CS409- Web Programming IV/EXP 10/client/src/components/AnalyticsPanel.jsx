import { useEffect, useState } from 'react'
import { getRoomSummary } from '../services/api.js'

function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value ?? 0)
}

export default function AnalyticsPanel({ roomId }) {
  const [summary, setSummary] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!roomId) return undefined
    let active = true
    setError('')
    getRoomSummary(roomId)
      .then((nextSummary) => {
        if (active) setSummary(nextSummary)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
    return () => { active = false }
  }, [roomId])

  if (!roomId) return null

  return (
    <section className="analytics-section panel" id="analytics" aria-labelledby="analytics-title">
      <div className="section-heading">
        <div>
          <h2 id="analytics-title">MongoDB analytics</h2>
          <p>Server-side aggregations and room-scoped reporting.</p>
        </div>
      </div>
      {error ? <p className="error-inline" role="alert">{error}</p> : !summary ? (
        <p className="analytics-caption">Loading analytics…</p>
      ) : (
        <div className="analytics-grid">
          <article><span>Total</span><strong>{formatCurrency(summary.totals?.totalAmount)}</strong></article>
          <article><span>Expenses</span><strong>{summary.totals?.expenseCount ?? 0}</strong></article>
          <article><span>Average</span><strong>{formatCurrency(summary.totals?.averageAmount)}</strong></article>
          <article><span>Categories</span><strong>{summary.byCategory?.length ?? 0}</strong></article>
        </div>
      )}
    </section>
  )
}
