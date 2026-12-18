import { useState } from 'react'

function getId(value) {
  return typeof value === 'string' ? value : value?.id ?? value?._id ?? ''
}

function ExpenseTable({ categories, expenses, members, onDelete, onEdit, onMarkPaid, userId }) {
  const [selectedCategory, setSelectedCategory] = useState('All categories')
  const [expandedExpenseId, setExpandedExpenseId] = useState(null)
  const filteredExpenses = selectedCategory === 'All categories'
    ? expenses
    : expenses.filter((expense) => expense.category === selectedCategory)

  function getMemberName(value) {
    const memberId = getId(value)
    return members.find((member) => member.id === memberId)?.name
      ?? value?.name
      ?? 'Unknown'
  }

  return (
    <section className="panel history-panel">
      <div className="history-heading">
        <div>
          <h3>Recent activity</h3>
          <p>Your household&apos;s shared spending.</p>
        </div>
        <label className="visually-hidden" htmlFor="category-filter">Filter expenses by category</label>
        <select
          className="category-filter"
          id="category-filter"
          value={selectedCategory}
          onChange={(event) => setSelectedCategory(event.target.value)}
        >
          <option>All categories</option>
          {categories.map((category) => <option key={category}>{category}</option>)}
        </select>
      </div>

      {filteredExpenses.length === 0 ? (
        <div className="table-empty-state">
          <span aria-hidden="true">◌</span>
          <strong>{expenses.length ? 'No expenses in this category' : 'No expenses here yet'}</strong>
          <p>{expenses.length ? 'Choose a different category or add an expense.' : 'Add an expense to start tracking shared costs.'}</p>
        </div>
      ) : (
        <div className="table-scroll">
          <table className="expense-table">
            <thead>
              <tr>
                <th scope="col">Expense</th>
                <th scope="col">Paid by</th>
                <th scope="col">Date</th>
                <th scope="col" className="amount-heading">Amount</th>
                <th scope="col">Payments</th>
                <th scope="col"><span className="visually-hidden">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {filteredExpenses.map((expense) => {
                const expanded = expandedExpenseId === expense.id
                return (
                  <FragmentRow
                    key={expense.id}
                    categories={categories}
                    expense={expense}
                    expanded={expanded}
                    getMemberName={getMemberName}
                    onDelete={onDelete}
                    onEdit={onEdit}
                    onMarkPaid={onMarkPaid}
                    onToggle={() => setExpandedExpenseId(expanded ? null : expense.id)}
                    userId={userId}
                  />
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      <div className="history-footer">
        <span>{filteredExpenses.length} {filteredExpenses.length === 1 ? 'expense' : 'expenses'}</span>
        <span>Balances split from all room expenses</span>
      </div>
    </section>
  )
}

function FragmentRow({
  categories,
  expense,
  expanded,
  getMemberName,
  onDelete,
  onEdit,
  onMarkPaid,
  onToggle,
  userId,
}) {
  const ownShare = expense.shares.find((share) => getId(share.member) === userId)
  const paidShares = expense.shares.filter((share) => share.paid).length

  return (
    <>
      <tr>
        <td>
          <span className={`category-mark category-${categorySlug(expense.category)}`}>
            {categoryInitial(expense.category)}
          </span>
          <span className="expense-title-cell">
            <strong>{expense.title}</strong>
            <small>{expense.category}</small>
          </span>
        </td>
        <td className="paid-by-cell">{getMemberName(expense.paidBy)}</td>
        <td className="date-cell">{formatDate(expense.date)}</td>
        <td className="amount-cell">{formatCurrency(expense.amount)}</td>
        <td className="payment-status-cell">
          {ownShare && !ownShare.paid ? (
            <button
              className="mark-paid-button"
              type="button"
              onClick={() => onMarkPaid(expense.id)}
            >
              Mark my share paid
            </button>
          ) : ownShare ? (
            <span className="paid-badge">✓ Paid</span>
          ) : (
            <span>{paidShares}/{expense.shares.length} paid</span>
          )}
        </td>
        <td>
          <div className="row-actions">
            <button type="button" aria-label={`${expanded ? 'Hide' : 'View'} details for ${expense.title}`} title="Toggle details" onClick={onToggle}>
              {expanded ? '⌃' : '⌄'}
            </button>
            <button type="button" aria-label={`Edit ${expense.title}`} title="Edit expense" onClick={() => onEdit(expense)}>✎</button>
            <button type="button" aria-label={`Delete ${expense.title}`} title="Delete expense" onClick={() => onDelete(expense.id)}>×</button>
          </div>
        </td>
      </tr>
      {expanded && (
        <tr className="expense-detail-row">
          <td colSpan={6}>
            <div>
              <span><strong>Category:</strong> {categories.includes(expense.category) ? expense.category : 'Other'}</span>
              <span><strong>Paid in full by:</strong> {getMemberName(expense.paidBy)}</span>
              <span><strong>Share breakdown:</strong> {expense.shares.map((share) => (
                `${getMemberName(share.member)} ${formatCurrency(share.amount)} (${share.paid ? 'paid' : 'pending'})`
              )).join(' · ')}</span>
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

function categorySlug(category) {
  return category.toLowerCase().replace(/\s+/g, '-')
}

function categoryInitial(category) {
  return category === 'Wi-Fi' ? 'W' : category.charAt(0)
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount)
}

function formatDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default ExpenseTable
