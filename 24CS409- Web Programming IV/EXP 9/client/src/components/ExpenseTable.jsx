function currency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value ?? 0)
}

function formatDate(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function ExpenseTable({ expenses }) {
  if (expenses.length === 0) {
    return <div className="empty-state"><span className="empty-icon">▤</span><strong>No matching expenses</strong><p>Try another filter or check this room’s expense records.</p></div>
  }

  return (
    <div className="table-scroll">
      <table className="expense-table">
        <thead>
          <tr><th>Description</th><th>Category</th><th>Amount</th><th>Paid by</th><th>Date</th><th>Shares</th></tr>
        </thead>
        <tbody>
          {expenses.map((expense) => {
            const shares = expense.shares ?? []
            const unpaid = shares.filter((share) => !share.paid).length
            return (
              <tr key={expense._id}>
                <td className="description-cell"><span className="expense-symbol">{expense.category?.charAt(0) ?? 'E'}</span><strong>{expense.title}</strong></td>
                <td>{expense.category}</td>
                <td className="amount-cell">{currency(expense.amount)}</td>
                <td>{expense.paidBy?.name ?? 'Unknown member'}</td>
                <td>{formatDate(expense.date)}</td>
                <td><span className={`status-badge ${unpaid ? 'status-unpaid' : 'status-paid'}`}>{unpaid ? `${unpaid} unpaid` : 'Settled'}</span></td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
