import { useState } from 'react'
import { getExpensePaymentStatus } from '../utils/expenseCalculations.js'

function getName(value) {
  return typeof value === 'string' ? 'Unknown' : value?.name ?? 'Unknown'
}

function currency(value) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(value)
}

function dateLabel(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function ExpenseTable({ expenses, members }) {
  const [expandedId, setExpandedId] = useState('')

  return (
    <div className="table-scroll">
      <table className="expense-table">
        <thead>
          <tr>
            <th>Description</th><th>Category</th><th>Amount</th><th>Paid by</th><th>Date</th><th>Payment status</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {expenses.map((expense) => {
            const id = expense._id
            const status = getExpensePaymentStatus(expense)
            const expanded = expandedId === id
            return (
              <TableRows
                key={id}
                expense={expense}
                members={members}
                status={status}
                expanded={expanded}
                onToggle={() => setExpandedId(expanded ? '' : id)}
              />
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function TableRows({ expense, members, status, expanded, onToggle }) {
  return (
    <>
      <tr>
        <td className="description-cell"><span className="expense-symbol">{expense.category?.charAt(0) ?? 'E'}</span><strong>{expense.title}</strong></td>
        <td>{expense.category}</td>
        <td className="amount-cell">{currency(expense.amount)}</td>
        <td>{getName(expense.paidBy)}</td>
        <td>{dateLabel(expense.date)}</td>
        <td><span className={`status-badge status-${status.toLowerCase()}`}>{status}</span></td>
        <td><button className="details-button" type="button" onClick={onToggle} aria-expanded={expanded}>{expanded ? 'Hide' : 'Details'}</button></td>
      </tr>
      {expanded && (
        <tr className="details-row">
          <td colSpan="7">
            <strong>Share breakdown</strong>
            <div className="share-list">
              {(expense.shares ?? []).map((share, index) => {
                const person = typeof share.member === 'object'
                  ? share.member
                  : members.find((member) => member._id === share.member)
                return (
                  <span key={`${share.member?._id ?? share.member}-${index}`}>
                    {person?.name ?? 'Unknown'}: {currency(share.amount)} · {share.paid ? 'Paid' : 'Unpaid'}
                  </span>
                )
              })}
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

