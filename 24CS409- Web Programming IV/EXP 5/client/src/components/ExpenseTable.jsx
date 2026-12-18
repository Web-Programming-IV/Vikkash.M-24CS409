import { useState } from 'react'

function ExpenseTable({ categories, expenses, members, onDelete, onEdit }) {
  const [selectedCategory, setSelectedCategory] = useState('All categories')
  const [expandedExpenseId, setExpandedExpenseId] = useState(null)
  const filteredExpenses =
    selectedCategory === 'All categories'
      ? expenses
      : expenses.filter((expense) => expense.category === selectedCategory)

  function getMemberName(memberId) {
    return members.find((member) => member.id === memberId)?.name ?? 'Unknown'
  }

  return (
    <section className="panel history-panel">
      <div className="history-heading">
        <div>
          <h3>Recent activity</h3>
          <p>Your household&apos;s shared spending.</p>
        </div>
        <label className="visually-hidden" htmlFor="category-filter">
          Filter expenses by category
        </label>
        <select
          className="category-filter"
          id="category-filter"
          value={selectedCategory}
          onChange={(event) => setSelectedCategory(event.target.value)}
        >
          <option>All categories</option>
          {categories.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </div>

      {filteredExpenses.length === 0 ? (
        <div className="table-empty-state">
          <span aria-hidden="true">◌</span>
          <strong>No expenses here yet</strong>
          <p>Add an expense or choose a different category.</p>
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
                <th scope="col"><span className="visually-hidden">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {filteredExpenses.map((expense) => (
                <ExpenseRows
                  key={expense.id}
                  categories={categories}
                  expense={expense}
                  expanded={expandedExpenseId === expense.id}
                  memberCount={members.length}
                  paidByName={getMemberName(expense.paidBy)}
                  onDelete={onDelete}
                  onEdit={onEdit}
                  onToggleDetails={() =>
                    setExpandedExpenseId((current) => current === expense.id ? null : expense.id)
                  }
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="history-footer">
        <span>{filteredExpenses.length} {filteredExpenses.length === 1 ? 'expense' : 'expenses'}</span>
        <span>Balances split equally</span>
      </div>
    </section>
  )
}

function ExpenseRows({
  categories,
  expense,
  expanded,
  memberCount,
  paidByName,
  onDelete,
  onEdit,
  onToggleDetails,
}) {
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
        <td className="paid-by-cell">{paidByName}</td>
        <td className="date-cell">{formatDate(expense.date)}</td>
        <td className="amount-cell">{formatCurrency(expense.amount)}</td>
        <td>
          <div className="row-actions">
            <button
              type="button"
              aria-label={`${expanded ? 'Hide' : 'View'} details for ${expense.title}`}
              title={expanded ? 'Hide details' : 'View details'}
              onClick={onToggleDetails}
            >
              {expanded ? '⌃' : '⌄'}
            </button>
            <button
              type="button"
              aria-label={`Edit ${expense.title}`}
              title="Edit expense"
              onClick={() => onEdit(expense)}
            >
              ✎
            </button>
            <button
              type="button"
              aria-label={`Delete ${expense.title}`}
              title="Delete expense"
              onClick={() => onDelete(expense.id)}
            >
              ×
            </button>
          </div>
        </td>
      </tr>
      {expanded && (
        <tr className="expense-detail-row">
          <td colSpan={5}>
            <div>
              <span><strong>Category:</strong> {categories.includes(expense.category) ? expense.category : 'Other'}</span>
              <span><strong>Paid in full by:</strong> {paidByName}</span>
              <span><strong>Equal share:</strong> {formatCurrency(expense.amount / memberCount)} per roommate</span>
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

function formatDate(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default ExpenseTable
