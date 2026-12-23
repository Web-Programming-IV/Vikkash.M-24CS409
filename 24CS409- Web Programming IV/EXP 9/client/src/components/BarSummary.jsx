function currency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value ?? 0)
}

export default function BarSummary({ title, caption, rows, labelKey, amountKey }) {
  const largestAmount = Math.max(0, ...rows.map((row) => Number(row[amountKey]) || 0))

  return (
    <section className="panel analytics-panel">
      <div className="section-heading">
        <div><span className="eyebrow">AGGREGATION</span><h2>{title}</h2><p>{caption}</p></div>
        <span className="record-count">{rows.length}</span>
      </div>
      {rows.length === 0
        ? <p className="empty-inline">No records for this room yet.</p>
        : (
          <ul className="bar-list">
            {rows.map((row, index) => {
              const amount = Number(row[amountKey]) || 0
              const width = largestAmount ? Math.max((amount / largestAmount) * 100, 2) : 0
              return (
                <li className="bar-item" key={`${row[labelKey]}-${index}`}>
                  <div className="bar-label"><span>{row[labelKey]}</span><strong>{currency(amount)}</strong></div>
                  <div className="bar-track" aria-label={`${row[labelKey]} ${currency(amount)}`}>
                    <span className="bar-fill" style={{ width: `${width}%` }} />
                  </div>
                  <small>{row.expenseCount ?? row.shareCount ?? ''}{row.expenseCount !== undefined ? ' expenses' : row.shareCount !== undefined ? ' shares' : ''}</small>
                </li>
              )
            })}
          </ul>
        )}
    </section>
  )
}
