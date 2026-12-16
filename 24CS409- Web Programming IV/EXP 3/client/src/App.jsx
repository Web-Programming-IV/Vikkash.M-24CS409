import { useState } from 'react'
import AuthScreen from './components/AuthScreen.jsx'
import ExpenseForm from './components/ExpenseForm.jsx'
import ExpenseTable from './components/ExpenseTable.jsx'
import RoomMembers from './components/RoomMembers.jsx'
import Sidebar from './components/Sidebar.jsx'
import './App.css'

const members = [
  { id: 'member-maya', name: 'Maya Patel', role: 'Room organizer', color: 'violet' },
  { id: 'member-noah', name: 'Noah Kim', role: 'Roommate', color: 'blue' },
  { id: 'member-sofia', name: 'Sofia Garcia', role: 'Roommate', color: 'peach' },
  { id: 'member-ethan', name: 'Ethan Brooks', role: 'Roommate', color: 'green' },
]

const initialExpenses = [
  {
    id: 'expense-rent',
    title: 'December rent',
    category: 'Rent',
    amount: 32000,
    paidBy: 'member-maya',
    date: '2026-12-01',
  },
  {
    id: 'expense-groceries',
    title: 'Weekly groceries',
    category: 'Groceries',
    amount: 2480.5,
    paidBy: 'member-ethan',
    date: '2026-12-04',
  },
  {
    id: 'expense-electricity',
    title: 'Electricity bill',
    category: 'Electricity',
    amount: 2180,
    paidBy: 'member-noah',
    date: '2026-12-08',
  },
  {
    id: 'expense-wifi',
    title: 'Monthly Wi-Fi',
    category: 'Wi-Fi',
    amount: 999,
    paidBy: 'member-sofia',
    date: '2026-12-10',
  },
  {
    id: 'expense-market',
    title: 'Household supplies',
    category: 'Groceries',
    amount: 735.25,
    paidBy: 'member-maya',
    date: '2026-12-12',
  },
]

const categoryNames = ['Rent', 'Groceries', 'Electricity', 'Wi-Fi']

function createEmptyExpense() {
  return {
    title: '',
    category: 'Rent',
    amount: '',
    paidBy: members[0].id,
    date: new Date().toLocaleDateString('en-CA'),
  }
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [expenses, setExpenses] = useState(initialExpenses)
  const [editingExpenseId, setEditingExpenseId] = useState(null)
  const [formValues, setFormValues] = useState(createEmptyExpense)

  const totalExpenses = expenses.reduce(
    (total, expense) => total + expense.amount,
    0,
  )

  const totalCents = Math.round(totalExpenses * 100)
  const shareCents = Math.floor(totalCents / members.length)
  const extraShareCents = totalCents % members.length
  const memberBalances = members.map((member, index) => {
    const paidCents = Math.round(
      expenses.reduce(
        (total, expense) =>
          expense.paidBy === member.id ? total + expense.amount : total,
        0,
      ) * 100,
    )
    const memberShareCents = shareCents + (index < extraShareCents ? 1 : 0)
    const balance = (paidCents - memberShareCents) / 100

    return { ...member, balance }
  })
  const personalBalance = memberBalances[0]?.balance ?? 0

  function resetForm() {
    setEditingExpenseId(null)
    setFormValues(createEmptyExpense())
  }

  function handleSaveExpense(expenseDetails) {
    const expense = {
      ...expenseDetails,
      amount: Number(expenseDetails.amount),
    }

    if (editingExpenseId) {
      setExpenses((currentExpenses) =>
        currentExpenses.map((item) =>
          item.id === editingExpenseId ? { ...item, ...expense } : item,
        ),
      )
    } else {
      setExpenses((currentExpenses) => [
        { id: crypto.randomUUID(), ...expense },
        ...currentExpenses,
      ])
    }

    resetForm()
  }

  function handleEditExpense(expense) {
    setEditingExpenseId(expense.id)
    setFormValues({
      title: expense.title,
      category: expense.category,
      amount: String(expense.amount),
      paidBy: expense.paidBy,
      date: expense.date,
    })
    document.getElementById('expense-form')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }

  function handleDeleteExpense(expenseId) {
    setExpenses((currentExpenses) =>
      currentExpenses.filter((expense) => expense.id !== expenseId),
    )

    if (editingExpenseId === expenseId) {
      resetForm()
    }
  }

  function handleFormChange(field, value) {
    setFormValues((currentValues) => ({
      ...currentValues,
      [field]: value,
    }))
  }

  if (!isAuthenticated) {
    return <AuthScreen onAuthenticate={() => setIsAuthenticated(true)} />
  }

  return (
    <div className="app-shell">
      <Sidebar onLogout={() => setIsAuthenticated(false)} />

      <main className="workspace">
        <header className="workspace-header" id="overview">
          <div>
            <p className="eyebrow">YOUR HOME / DECEMBER 2026</p>
            <h1>Good morning, Maya <span aria-hidden="true">✦</span></h1>
            <p className="page-description">
              Here&apos;s what&apos;s happening with your shared expenses.
            </p>
          </div>
          <button
            className="invite-button"
            type="button"
            onClick={() =>
              window.alert('Room invites will be available in a future version.')
            }
          >
            <span aria-hidden="true">＋</span> Invite roommate
          </button>
        </header>

        <section className="summary-grid" aria-label="Room expense summary">
          <article className="summary-card summary-card-total">
            <span className="summary-icon icon-lilac" aria-hidden="true">₹</span>
            <span className="summary-copy">
              <span className="summary-label">Total shared expenses</span>
              <strong>{formatCurrency(totalExpenses)}</strong>
              <span className="summary-caption">Across this household</span>
            </span>
          </article>
          <article className="summary-card summary-card-balance">
            <span className="summary-icon icon-mint" aria-hidden="true">↗</span>
            <span className="summary-copy">
              <span className="summary-label">Your balance</span>
              <strong className={personalBalance >= 0 ? 'positive' : 'negative'}>
                {formatCurrency(Math.abs(personalBalance))}
              </strong>
              <span className="summary-caption">
                {personalBalance >= 0 ? 'You are owed' : 'You owe the household'}
              </span>
            </span>
          </article>
          <article className="summary-card summary-card-members">
            <span className="summary-icon icon-peach" aria-hidden="true">♧</span>
            <span className="summary-copy">
              <span className="summary-label">Roommates</span>
              <strong>{members.length} members</strong>
              <span className="summary-caption">Sharing this space</span>
            </span>
            <div className="mini-avatars" aria-hidden="true">
              {members.map((member) => (
                <span className={`avatar avatar-${member.color}`} key={member.id}>
                  {getInitials(member.name)}
                </span>
              ))}
            </div>
          </article>
        </section>

        <section className="members-section" aria-labelledby="members-title">
          <div className="section-heading">
            <div>
              <h2 id="members-title">Your roommates</h2>
              <p>Everyone&apos;s share, all in one place.</p>
            </div>
            <a className="subtle-link" href="#expense-history">View activity <span aria-hidden="true">→</span></a>
          </div>
          <RoomMembers members={memberBalances} />
        </section>

        <section className="expenses-section" id="expense-history">
          <div className="section-heading">
            <div>
              <h2>Expenses</h2>
              <p>Track what the household spends together.</p>
            </div>
            <span className="period-pill"><span aria-hidden="true">◷</span> December 2026</span>
          </div>

          <div className="expense-layout">
            <ExpenseForm
              categories={categoryNames}
              editingExpenseId={editingExpenseId}
              formValues={formValues}
              members={members}
              onCancel={resetForm}
              onChange={handleFormChange}
              onSave={handleSaveExpense}
            />
            <ExpenseTable
              categories={categoryNames}
              expenses={expenses}
              members={members}
              onDelete={handleDeleteExpense}
              onEdit={handleEditExpense}
            />
          </div>
        </section>

        <footer className="workspace-footer">
          Demo data is kept in React state and resets when you refresh the page.
        </footer>
      </main>
    </div>
  )
}

function getInitials(name) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase()
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount)
}

export default App
