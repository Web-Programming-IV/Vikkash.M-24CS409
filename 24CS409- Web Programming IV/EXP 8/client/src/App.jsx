import { useEffect, useMemo, useState } from 'react'
import ErrorMessage from './components/ErrorMessage.jsx'
import ExpenseFilters from './components/ExpenseFilters.jsx'
import ExpenseSummary from './components/ExpenseSummary.jsx'
import ExpenseTable from './components/ExpenseTable.jsx'
import Loading from './components/Loading.jsx'
import RoomDetails from './components/RoomDetails.jsx'
import RoomMembers from './components/RoomMembers.jsx'
import RoomSelector from './components/RoomSelector.jsx'
import Sidebar from './components/Sidebar.jsx'
import useRoomData from './hooks/useRoomData.js'
import { getProfile, login, register } from './services/api.js'
import {
  calculateExpenseSummary,
  getExpensePaymentStatus,
} from './utils/expenseCalculations.js'
import './App.css'

const categories = ['Rent', 'Groceries', 'Electricity', 'Wi-Fi', 'Maintenance', 'Other']
const emptyFilters = { search: '', category: '', status: '', sort: 'date-desc' }

export default function App() {
  const [token, setToken] = useState(() => sessionStorage.getItem('smartroom_token') ?? '')
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(Boolean(sessionStorage.getItem('smartroom_token')))
  const [authError, setAuthError] = useState('')
  const [filters, setFilters] = useState(emptyFilters)
  const data = useRoomData(token)

  useEffect(() => {
    if (!token) {
      setAuthLoading(false)
      setUser(null)
      return undefined
    }
    let active = true
    setAuthLoading(true)
    getProfile()
      .then(({ user: profile }) => { if (active) setUser(profile) })
      .catch((error) => {
        if (!active) return
        sessionStorage.removeItem('smartroom_token')
        setToken('')
        setUser(null)
        setAuthError(error.message)
      })
      .finally(() => { if (active) setAuthLoading(false) })
    return () => { active = false }
  }, [token])

  async function handleAuthentication(form, mode) {
    setAuthError('')
    try {
      const result = mode === 'register' ? await register(form) : await login(form)
      sessionStorage.setItem('smartroom_token', result.token)
      setToken(result.token)
      setUser(result.user)
    } catch (error) {
      setAuthError(error.message)
    }
  }

  function signOut() {
    sessionStorage.removeItem('smartroom_token')
    setToken('')
    setUser(null)
  }

  const summary = useMemo(() => {
    const calculated = calculateExpenseSummary(data.expenses, data.room?.members ?? [])
    if (!data.balanceSummary) return calculated
    return {
      ...calculated,
      total: data.balanceSummary.total,
      expenseCount: data.balanceSummary.expenseCount,
      unpaidTotal: data.balanceSummary.unpaidTotal,
      balances: data.balanceSummary.balances,
    }
  }, [data.balanceSummary, data.expenses, data.room])

  const filteredExpenses = useMemo(() => {
    const query = filters.search.trim().toLocaleLowerCase()
    const filtered = data.expenses.filter((expense) => {
      const matchesQuery = !query
        || expense.title?.toLocaleLowerCase().includes(query)
        || expense.category?.toLocaleLowerCase().includes(query)
      const matchesCategory = !filters.category || expense.category === filters.category
      const status = getExpensePaymentStatus(expense)
      const matchesStatus = !filters.status || status === filters.status
      return matchesQuery && matchesCategory && matchesStatus
    })
    return filtered.sort((first, second) => {
      if (filters.sort === 'amount-desc') return Number(second.amount) - Number(first.amount)
      if (filters.sort === 'amount-asc') return Number(first.amount) - Number(second.amount)
      const dateOrder = new Date(first.date).getTime() - new Date(second.date).getTime()
      return filters.sort === 'date-asc' ? dateOrder : -dateOrder
    })
  }, [data.expenses, filters])

  if (authLoading) return <main className="auth-page"><Loading /></main>
  if (!token || !user) {
    return <AuthScreen onAuthenticate={handleAuthentication} error={authError} />
  }

  return (
    <div className="app-shell" id="overview">
      <Sidebar user={user} memberCount={data.room?.members?.length ?? 0} />
      <main className="main-content">
        <header className="topbar">
          <div><span className="eyebrow">SMARTROOM / OVERVIEW</span><h1>Room expenses</h1></div>
          <div className="topbar-actions">
            {data.rooms.length > 0 && (
              <RoomSelector rooms={data.rooms} selectedRoomId={data.selectedRoomId} onChange={data.setSelectedRoomId} />
            )}
            <button className="button button-secondary" type="button" onClick={data.refresh} disabled={data.loading}>
              <span aria-hidden="true">↻</span> Refresh
            </button>
            <button className="button button-quiet" type="button" onClick={signOut}>Sign out</button>
          </div>
        </header>

        {data.error && <ErrorMessage message={data.error} onRetry={data.refresh} />}
        {data.loading && <Loading />}
        {!data.loading && !data.error && data.rooms.length === 0 && (
          <section className="panel no-rooms"><span className="empty-icon">⌂</span><h2>No rooms yet</h2><p>Your account is not a member of any SmartRoom rooms.</p></section>
        )}
        {!data.loading && !data.error && data.room && (
          <>
            <RoomDetails room={data.room} />
            <ExpenseSummary summary={summary} userId={user.id} />
            <div className="dashboard-grid">
              <section className="panel expenses-panel" id="expenses">
                <div className="section-heading">
                  <div><span className="eyebrow">DATABASE RECORDS</span><h2>Expenses</h2><p>Expense records stored in your selected MongoDB room.</p></div>
                  <span className="record-count">{filteredExpenses.length} shown</span>
                </div>
                <ExpenseFilters categories={categories} filters={filters} onChange={setFilters} />
                {filteredExpenses.length === 0
                  ? <div className="empty-state"><span className="empty-icon">▤</span><strong>{data.expenses.length ? 'No matching expenses' : 'No expenses recorded yet'}</strong><p>{data.expenses.length ? 'Try changing your search or filters.' : 'Expenses added to this SmartRoom will appear here.'}</p></div>
                  : <ExpenseTable expenses={filteredExpenses} members={data.room.members ?? []} />}
                <div className="table-footer">{summary.paidShareCount} paid shares · {summary.unpaidShareCount} unpaid shares</div>
              </section>
              <section className="panel members-panel" id="members">
                <div className="section-heading">
                  <div><span className="eyebrow">ROOMMATES</span><h2>Room members</h2><p>Registered accounts in this room.</p></div>
                  <span className="record-count">{data.room.members?.length ?? 0}</span>
                </div>
                <RoomMembers members={data.room.members ?? []} balances={summary.balances} />
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  )
}

function AuthScreen({ onAuthenticate, error }) {
  const [mode, setMode] = useState('login')
  const [values, setValues] = useState({ name: '', email: '', password: '' })
  const [submitting, setSubmitting] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setSubmitting(true)
    await onAuthenticate(values, mode)
    setSubmitting(false)
  }

  return (
    <main className="auth-page">
      <section className="auth-card panel">
        <a className="brand auth-brand" href="#overview"><span className="brand-mark">S</span><span>smartroom</span></a>
        <span className="eyebrow">ROOMMATE EXPENSES</span>
        <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <p>Sign in to securely view your rooms and expense data.</p>
        <form className="auth-form" onSubmit={submit}>
          {mode === 'register' && (
            <label>Name<input required maxLength="100" value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} /></label>
          )}
          <label>Email address<input required type="email" autoComplete="email" value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} /></label>
          <label>Password<input required type="password" minLength="8" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={values.password} onChange={(event) => setValues({ ...values, password: event.target.value })} /></label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="button button-primary auth-submit" type="submit" disabled={submitting}>{submitting ? 'Connecting…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
        </form>
        <button className="auth-toggle" type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setValues({ name: '', email: '', password: '' }) }}>
          {mode === 'login' ? 'New to SmartRoom? Create an account' : 'Already registered? Sign in'}
        </button>
      </section>
    </main>
  )
}

