import { useEffect, useState } from 'react'
import AuthScreen from './components/AuthScreen.jsx'
import BarSummary from './components/BarSummary.jsx'
import ExpenseTable from './components/ExpenseTable.jsx'
import {
  getExpenseIndexes,
  getProfile,
  getQueryPlan,
  getRoomExpenses,
  getRooms,
  getRoomSummary,
  login,
  register,
} from './services/api.js'
import './App.css'

const categories = ['Rent', 'Groceries', 'Electricity', 'Wi-Fi', 'Maintenance', 'Other']
const initialFilters = {
  category: '',
  startDate: '',
  endDate: '',
  paid: '',
  sortBy: 'date',
  sortOrder: 'desc',
  pageSize: '10',
  page: 1,
}

function currency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value ?? 0)
}

function initials(name = '') {
  return name.split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase() || '?'
}

function MetricCard({ label, value, detail, tone }) {
  return (
    <article className={`summary-card panel ${tone}`}>
      <span className="summary-label">{label}</span>
      <strong className="summary-value">{value}</strong>
      <span className="summary-detail">{detail}</span>
    </article>
  )
}

export default function App() {
  const [token, setToken] = useState(() => sessionStorage.getItem('smartroom_token') ?? '')
  const [user, setUser] = useState(null)
  const [rooms, setRooms] = useState([])
  const [roomId, setRoomId] = useState('')
  const [summary, setSummary] = useState(null)
  const [expenses, setExpenses] = useState([])
  const [pagination, setPagination] = useState({ page: 1, pageSize: 10, total: 0, pageCount: 0 })
  const [draftFilters, setDraftFilters] = useState(initialFilters)
  const [filters, setFilters] = useState(initialFilters)
  const [sessionLoading, setSessionLoading] = useState(Boolean(token))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [authError, setAuthError] = useState('')
  const [diagnostics, setDiagnostics] = useState(null)
  const [diagnosticLoading, setDiagnosticLoading] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!token) {
      setSessionLoading(false)
      setUser(null)
      setRooms([])
      setRoomId('')
      return undefined
    }

    let active = true
    setSessionLoading(true)
    Promise.all([getProfile(), getRooms()])
      .then(([profileResult, roomResult]) => {
        if (!active) return
        setUser(profileResult.user)
        setRooms(roomResult.rooms)
        setRoomId((currentId) => (
          roomResult.rooms.some((room) => room.id === currentId)
            ? currentId
            : roomResult.rooms[0]?.id ?? ''
        ))
      })
      .catch((requestError) => {
        if (!active) return
        sessionStorage.removeItem('smartroom_token')
        setToken('')
        setAuthError(requestError.message)
      })
      .finally(() => { if (active) setSessionLoading(false) })

    return () => { active = false }
  }, [token])

  useEffect(() => {
    if (!token || !roomId) {
      setSummary(null)
      setExpenses([])
      setPagination({ page: 1, pageSize: Number(filters.pageSize), total: 0, pageCount: 0 })
      return undefined
    }

    let active = true
    setLoading(true)
    setError('')
    setDiagnostics(null)
    Promise.all([getRoomSummary(roomId), getRoomExpenses(roomId, filters)])
      .then(([summaryResult, expenseResult]) => {
        if (!active) return
        setSummary(summaryResult.summary)
        setExpenses(expenseResult.expenses)
        setPagination(expenseResult.pagination)
      })
      .catch((requestError) => { if (active) setError(requestError.message) })
      .finally(() => { if (active) setLoading(false) })

    return () => { active = false }
  }, [filters, reloadKey, roomId, token])

  async function handleAuthentication(values, mode) {
    setAuthError('')
    try {
      const result = mode === 'register' ? await register(values) : await login(values)
      sessionStorage.setItem('smartroom_token', result.token)
      setToken(result.token)
      setUser(result.user)
    } catch (requestError) {
      setAuthError(requestError.message)
    }
  }

  function signOut() {
    sessionStorage.removeItem('smartroom_token')
    setToken('')
    setUser(null)
    setSummary(null)
    setExpenses([])
    setError('')
    setAuthError('')
  }

  function applyFilters(event) {
    event.preventDefault()
    setFilters({ ...draftFilters, page: 1 })
  }

  function resetFilters() {
    setDraftFilters(initialFilters)
    setFilters(initialFilters)
  }

  async function inspectQuery() {
    setDiagnosticLoading(true)
    setError('')
    try {
      const [plan, indexResult] = await Promise.all([
        getQueryPlan(roomId, filters),
        getExpenseIndexes(roomId),
      ])
      setDiagnostics({ ...plan, indexes: indexResult.indexes })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setDiagnosticLoading(false)
    }
  }

  if (sessionLoading) {
    return <main className="auth-page"><div className="loading-state"><span className="spinner" />Loading your SmartRoom account…</div></main>
  }

  if (!token || !user) return <AuthScreen onAuthenticate={handleAuthentication} error={authError} />

  const totals = summary?.totals ?? { totalAmount: 0, expenseCount: 0, averageAmount: 0 }
  const unpaid = summary?.byPaymentStatus?.find((item) => item.status === 'Unpaid')
  const paid = summary?.byPaymentStatus?.find((item) => item.status === 'Paid')
  const currentPage = Math.max(1, pagination.page)
  const pageCount = Math.max(1, pagination.pageCount)

  return (
    <div className="app-shell" id="overview">
      <aside className="sidebar">
        <a className="brand" href="#overview"><span className="brand-mark">S</span><span>smartroom</span></a>
        <p className="sidebar-label">WORKSPACE</p>
        <nav className="side-nav" aria-label="Dashboard">
          <a className="active" href="#overview"><span>⌂</span> Analytics</a>
          <a href="#reports"><span>▥</span> Reports</a>
          <a href="#expenses"><span>▤</span> Expenses</a>
          <a href="#database"><span>⌘</span> Query plan</a>
        </nav>
        <div className="sidebar-footer">
          <div className="connection-card"><span className="connection-dot" /><span><strong>MongoDB analytics</strong><small>Room-scoped records</small></span></div>
          <div className="user-chip"><span className="avatar">{initials(user.name)}</span><span className="user-name"><strong>{user.name}</strong><small>{user.email}</small></span></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div><span className="eyebrow">SMARTROOM / EXPERIMENT 09</span><h1>Advanced data operations</h1></div>
          <div className="topbar-actions">
            {rooms.length > 0 && (
              <label className="room-select-label">
                <span>Selected room</span>
                <select value={roomId} onChange={(event) => setRoomId(event.target.value)}>
                  {rooms.map((room) => <option value={room.id} key={room.id}>{room.roomName}</option>)}
                </select>
              </label>
            )}
            <button className="button button-secondary" type="button" onClick={() => setReloadKey((key) => key + 1)} disabled={loading}>
              <span aria-hidden="true">↻</span> Refresh
            </button>
            <button className="button button-quiet" type="button" onClick={signOut}>Sign out</button>
          </div>
        </header>

        {error && <div className="error-state" role="alert"><span className="error-icon">!</span><div><strong>Request failed</strong><p>{error}</p></div></div>}
        {loading && <div className="loading-state"><span className="spinner" />Querying MongoDB…</div>}
        {!loading && !error && rooms.length === 0 && (
          <section className="panel no-rooms"><span className="empty-icon">⌂</span><h2>No rooms available</h2><p>This account is not a member of a room. Use an existing SmartRoom account and room to view records.</p></section>
        )}

        {!loading && !error && summary && (
          <>
            <section className="room-banner panel">
              <div className="room-banner-icon">⌂</div>
              <div><span className="eyebrow">CURRENT ROOM</span><h2>{rooms.find((room) => room.id === roomId)?.roomName}</h2><p>{rooms.find((room) => room.id === roomId)?.memberCount ?? 0} roommates · Aggregates are read from MongoDB</p></div>
              <span className="record-count">{totals.expenseCount} records</span>
            </section>

            <section className="summary-grid" aria-label="Room totals">
              <MetricCard label="Total recorded" value={currency(totals.totalAmount)} detail={`${totals.expenseCount} expense records`} tone="violet" />
              <MetricCard label="Average expense" value={currency(totals.averageAmount)} detail="Per recorded expense" tone="blue" />
              <MetricCard label="Unpaid shares" value={currency(unpaid?.totalAmount)} detail={`${unpaid?.shareCount ?? 0} member shares`} tone="amber" />
              <MetricCard label="Paid shares" value={currency(paid?.totalAmount)} detail={`${paid?.shareCount ?? 0} settled shares`} tone="green" />
            </section>

            <div className="reports-grid" id="reports">
              <BarSummary title="Paid by roommate" caption="Expense amount grouped by payer." rows={summary.byPayer ?? []} labelKey="name" amountKey="paidAmount" />
              <BarSummary title="Member share summary" caption="Allocated, settled, and outstanding member shares." rows={summary.byMember ?? []} labelKey="name" amountKey="allocatedAmount" />
              <BarSummary title="Category totals" caption="Expenses grouped by SmartRoom category." rows={summary.byCategory ?? []} labelKey="category" amountKey="totalAmount" />
              <BarSummary title="Monthly report" caption="Expense totals grouped by calendar month." rows={summary.byMonth ?? []} labelKey="period" amountKey="totalAmount" />
            </div>

            <section className="panel expenses-panel" id="expenses">
              <div className="section-heading">
                <div><span className="eyebrow">FILTERED DATABASE RECORDS</span><h2>Room expenses</h2><p>Filtering, sorting, counting, and pagination run on the server.</p></div>
                <span className="record-count">{pagination.total} matches</span>
              </div>
              <form className="filters advanced-filters" onSubmit={applyFilters}>
                <label className="filter-field"><span>Category</span><select value={draftFilters.category} onChange={(event) => setDraftFilters({ ...draftFilters, category: event.target.value })}><option value="">All categories</option>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
                <label className="filter-field"><span>From</span><input type="date" value={draftFilters.startDate} onChange={(event) => setDraftFilters({ ...draftFilters, startDate: event.target.value })} /></label>
                <label className="filter-field"><span>To</span><input type="date" value={draftFilters.endDate} onChange={(event) => setDraftFilters({ ...draftFilters, endDate: event.target.value })} /></label>
                <label className="filter-field"><span>Share status</span><select value={draftFilters.paid} onChange={(event) => setDraftFilters({ ...draftFilters, paid: event.target.value })}><option value="">All statuses</option><option value="true">Paid share</option><option value="false">Unpaid share</option></select></label>
                <label className="filter-field"><span>Sort by</span><select value={draftFilters.sortBy} onChange={(event) => setDraftFilters({ ...draftFilters, sortBy: event.target.value })}><option value="date">Expense date</option><option value="amount">Amount</option></select></label>
                <label className="filter-field"><span>Order</span><select value={draftFilters.sortOrder} onChange={(event) => setDraftFilters({ ...draftFilters, sortOrder: event.target.value })}><option value="desc">Descending</option><option value="asc">Ascending</option></select></label>
                <label className="filter-field"><span>Rows per page</span><select value={draftFilters.pageSize} onChange={(event) => setDraftFilters({ ...draftFilters, pageSize: event.target.value })}><option value="10">10</option><option value="25">25</option><option value="50">50</option><option value="100">100</option></select></label>
                <div className="filter-actions"><button className="button button-primary" type="submit">Apply filters</button><button className="button button-secondary" type="button" onClick={resetFilters}>Reset</button></div>
              </form>
              <ExpenseTable expenses={expenses} />
              <div className="pagination">
                <span>Page {currentPage} of {pageCount} · {pagination.total} records</span>
                <div>
                  <button className="button button-secondary" type="button" disabled={currentPage <= 1 || loading} onClick={() => setFilters({ ...filters, page: currentPage - 1 })}>Previous</button>
                  <button className="button button-secondary" type="button" disabled={currentPage >= pageCount || loading} onClick={() => setFilters({ ...filters, page: currentPage + 1 })}>Next</button>
                </div>
              </div>
            </section>

            <section className="panel database-panel" id="database">
              <div className="section-heading">
                <div><span className="eyebrow">DATABASE DIAGNOSTICS</span><h2>Index and query plan</h2><p>Run explain on the current server-side filter; timings are from this MongoDB instance.</p></div>
                <button className="button button-primary" type="button" onClick={inspectQuery} disabled={diagnosticLoading}>{diagnosticLoading ? 'Inspecting…' : 'Inspect query plan'}</button>
              </div>
              {diagnostics
                ? (
                  <div className="diagnostic-grid">
                    <div className="diagnostic-card"><span>Winning stage</span><strong>{diagnostics.winningPlan?.stage ?? 'Not reported'}</strong></div>
                    <div className="diagnostic-card"><span>Index</span><strong>{diagnostics.winningPlan?.indexName ?? 'No index reported'}</strong></div>
                    <div className="diagnostic-card"><span>Execution time</span><strong>{diagnostics.executionStats.executionTimeMillis ?? '—'} ms</strong></div>
                    <div className="diagnostic-card"><span>Keys / documents examined</span><strong>{diagnostics.executionStats.totalKeysExamined ?? '—'} / {diagnostics.executionStats.totalDocsExamined ?? '—'}</strong></div>
                    <div className="index-list">
                      <strong>Expense collection indexes</strong>
                      {diagnostics.indexes.map((index) => <code key={index.name}>{index.name}: {JSON.stringify(index.key)}</code>)}
                    </div>
                    <p className="diagnostic-note">{diagnostics.note}</p>
                  </div>
                )
                : <p className="empty-inline">No explain results requested yet. This action only reads query-plan statistics.</p>}
            </section>
          </>
        )}
      </main>
    </div>
  )
}
