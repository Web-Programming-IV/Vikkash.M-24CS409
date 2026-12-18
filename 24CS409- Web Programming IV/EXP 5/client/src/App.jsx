import { useEffect, useState } from 'react'
import AuthScreen from './components/AuthScreen.jsx'
import CreateRoomModal from './components/CreateRoomModal.jsx'
import ExpenseForm from './components/ExpenseForm.jsx'
import ExpenseTable from './components/ExpenseTable.jsx'
import RoomMembers from './components/RoomMembers.jsx'
import Sidebar from './components/Sidebar.jsx'
import { calculateMemberBalances } from './utils/expenseSplit.js'
import './App.css'

const categoryNames = [
  'Rent',
  'Groceries',
  'Electricity',
  'Wi-Fi',
  'Maintenance',
  'Other',
]

const initialMembers = [
  { id: 'member-maya', name: 'Maya Patel', role: 'Room organizer', color: 'violet' },
  { id: 'member-noah', name: 'Noah Kim', role: 'Roommate', color: 'blue' },
  { id: 'member-sofia', name: 'Sofia Garcia', role: 'Roommate', color: 'peach' },
  { id: 'member-ethan', name: 'Ethan Brooks', role: 'Roommate', color: 'green' },
]

const initialExpenses = [
  { id: 'expense-rent', title: 'December rent', category: 'Rent', amount: 32000, paidBy: 'member-maya', date: '2026-12-01' },
  { id: 'expense-groceries', title: 'Weekly groceries', category: 'Groceries', amount: 2480.5, paidBy: 'member-ethan', date: '2026-12-04' },
  { id: 'expense-electricity', title: 'Electricity bill', category: 'Electricity', amount: 2180, paidBy: 'member-noah', date: '2026-12-08' },
  { id: 'expense-wifi', title: 'Monthly Wi-Fi', category: 'Wi-Fi', amount: 999, paidBy: 'member-sofia', date: '2026-12-10' },
  { id: 'expense-market', title: 'Household supplies', category: 'Groceries', amount: 735.25, paidBy: 'member-maya', date: '2026-12-12' },
]

function createEmptyExpense(memberId = '') {
  return {
    title: '',
    category: '',
    amount: '',
    paidBy: memberId,
    date: getTodayDate(),
  }
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [userName, setUserName] = useState('Maya Patel')
  const [roomName, setRoomName] = useState('Maple House')
  const [members, setMembers] = useState(initialMembers)
  const [expenses, setExpenses] = useState(initialExpenses)
  const [editingExpenseId, setEditingExpenseId] = useState(null)
  const [formValues, setFormValues] = useState(() => createEmptyExpense(initialMembers[0].id))
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false)
  const [notice, setNotice] = useState(null)

  useEffect(() => {
    if (!notice) return undefined

    const timeoutId = window.setTimeout(() => setNotice(null), 4200)
    return () => window.clearTimeout(timeoutId)
  }, [notice])

  const totalExpenses = expenses.reduce((total, expense) => total + expense.amount, 0)
  const memberBalances = calculateMemberBalances(members, expenses)
  const personalBalance =
    memberBalances.find((member) => member.name === userName)?.balance ?? 0

  function resetForm(memberId = members[0]?.id ?? '') {
    setEditingExpenseId(null)
    setFormValues(createEmptyExpense(memberId))
  }

  function handleAuthenticate(account) {
    if (account.name) {
      setUserName(account.name)
      setMembers((currentMembers) =>
        currentMembers.map((member, index) =>
          index === 0 ? { ...member, name: account.name } : member,
        ),
      )
    }
    if (account.roomName) setRoomName(account.roomName)
    setIsAuthenticated(true)
    setNotice({ type: 'success', message: `Welcome to SmartRoom, ${account.name || 'Maya'}!` })
  }

  function handleSaveExpense(expenseDetails) {
    const expense = { ...expenseDetails, amount: Number(expenseDetails.amount) }

    if (editingExpenseId) {
      setExpenses((currentExpenses) =>
        currentExpenses.map((item) =>
          item.id === editingExpenseId ? { ...item, ...expense } : item,
        ),
      )
      setNotice({ type: 'success', message: 'Expense details updated.' })
    } else {
      setExpenses((currentExpenses) => [
        { id: crypto.randomUUID(), ...expense },
        ...currentExpenses,
      ])
      setNotice({ type: 'success', message: 'Expense added and balances updated.' })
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

    if (editingExpenseId === expenseId) resetForm()
    setNotice({ type: 'success', message: 'Expense removed from this room.' })
  }

  function handleFormChange(field, value) {
    setFormValues((currentValues) => ({ ...currentValues, [field]: value }))
  }

  function handleCreateRoom(room) {
    const palette = ['blue', 'peach', 'green', 'violet']
    const organizer = {
      id: crypto.randomUUID(),
      name: userName,
      role: 'Room organizer',
      color: 'violet',
    }
    const invitedMembers = room.roommates.map((roommate, index) => ({
      id: crypto.randomUUID(),
      name: roommate.name,
      email: roommate.email,
      role: 'Roommate',
      color: palette[index % palette.length],
    }))

    setRoomName(room.roomName)
    setMembers([organizer, ...invitedMembers])
    setExpenses([])
    resetForm(organizer.id)
    setIsRoomModalOpen(false)
    setNotice({ type: 'success', message: `${room.roomName} is ready with ${invitedMembers.length} roommate${invitedMembers.length === 1 ? '' : 's'}.` })
  }

  if (!isAuthenticated) {
    return <AuthScreen onAuthenticate={handleAuthenticate} />
  }

  return (
    <div className="app-shell">
      <Sidebar
        memberCount={members.length}
        onCreateRoom={() => setIsRoomModalOpen(true)}
        onLogout={() => {
          setIsAuthenticated(false)
          setNotice(null)
        }}
        roomName={roomName}
        userName={userName}
      />

      <main className="workspace">
        <header className="workspace-header" id="overview">
          <div>
            <p className="eyebrow">YOUR HOME / DECEMBER 2026</p>
            <h1>Good morning, {userName.split(' ')[0]} <span aria-hidden="true">✦</span></h1>
            <p className="page-description">
              Here&apos;s what&apos;s happening with your shared expenses.
            </p>
          </div>
          <button className="invite-button" type="button" onClick={() => setIsRoomModalOpen(true)}>
            <span aria-hidden="true">＋</span> Create room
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
            <a className="subtle-link" href="#expense-history">
              View activity <span aria-hidden="true">→</span>
            </a>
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
              onCancel={() => resetForm()}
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

      {notice && (
        <div className={`toast toast-${notice.type}`} role="status" aria-live="polite">
          <span aria-hidden="true">{notice.type === 'success' ? '✓' : '!'}</span>
          <p>{notice.message}</p>
          <button type="button" aria-label="Dismiss notification" onClick={() => setNotice(null)}>×</button>
        </div>
      )}

      {isRoomModalOpen && (
        <CreateRoomModal
          onClose={() => setIsRoomModalOpen(false)}
          onCreate={handleCreateRoom}
        />
      )}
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

function getTodayDate() {
  const today = new Date()
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
  return localDate.toISOString().slice(0, 10)
}

export default App
