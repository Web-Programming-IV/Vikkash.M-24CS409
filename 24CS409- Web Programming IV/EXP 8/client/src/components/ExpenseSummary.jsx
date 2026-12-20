function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value ?? 0)
}

export default function ExpenseSummary({ summary, userId }) {
  const personalBalance = summary?.balances.find((item) => item.memberId === userId)?.balance ?? 0
  const metrics = [
    { label: 'Total expenses', value: formatCurrency(summary?.total), detail: `${summary?.expenseCount ?? 0} records`, tone: 'violet' },
    { label: 'Unpaid amount', value: formatCurrency(summary?.unpaidTotal), detail: `${summary?.unpaidShareCount ?? 0} unpaid shares`, tone: 'amber' },
    { label: 'Your balance', value: formatCurrency(Math.abs(personalBalance)), detail: personalBalance >= 0 ? 'To receive' : 'You owe', tone: personalBalance >= 0 ? 'green' : 'rose' },
    { label: 'Paid shares', value: formatCurrency(summary?.paidShareAmount), detail: `${summary?.paidShareCount ?? 0} settled shares`, tone: 'blue' },
  ]

  return (
    <section className="summary-grid" aria-label="Expense summary">
      {metrics.map((metric) => (
        <article className={`summary-card panel ${metric.tone}`} key={metric.label}>
          <span className="summary-label">{metric.label}</span>
          <strong className="summary-value">{metric.value}</strong>
          <span className="summary-detail">{metric.detail}</span>
        </article>
      ))}
    </section>
  )
}

