# EXPERIMENT 08

## Title
Displaying MongoDB Data in React

## Aim
To retrieve authenticated room, member, expense, and balance records from MongoDB through an Express API and display them in a React application.

## Algorithm
1. Configure MongoDB and JWT settings, then start the Express API and connect to the database.
2. Register or sign in to obtain a JWT and request the user's profile.
3. Request the rooms belonging to the authenticated user.
4. When a room is selected, verify membership on the server and retrieve its details, members, expenses, and balance summary.
5. Populate related member and payer data and return the records as JSON without exposing password hashes.
6. Render the selected room and its records in React.
7. Apply search, category and payment-status filters, sorting, refresh, loading, empty, and error states to the displayed data.

## Software Required
Node.js, npm, MongoDB, Express.js, Mongoose, React, Vite, Axios, JWT, bcryptjs, and a web browser.

## Program

### File 1: client/.env.example

```dotenv
VITE_API_URL=http://localhost:5000/api

```

### File 2: client/index.html

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="View SmartRoom expenses and roommate balances stored in MongoDB." />
    <meta name="theme-color" content="#20233c" />
    <title>SmartRoom | Expense overview</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>

```

### File 3: client/package.json

```json
{
  "name": "smartroom-exp8-client",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "test": "node --test",
    "preview": "vite preview"
  },
  "dependencies": {
    "axios": "^1.13.2",
    "react": "^19.3.1",
    "react-dom": "^19.3.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^6.3.1",
    "vite": "^8.4.3"
  }
}

```

### File 4: client/src/App.css

```css
:root {
  color-scheme: light;
  --ink: #30334b;
  --muted: #898da1;
  --line: #ececf2;
  --surface: #fff;
  --purple: #7669d6;
}

.app-shell { min-height: 100vh; }
.sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  z-index: 2;
  display: flex;
  width: 248px;
  flex-direction: column;
  padding: 28px 18px 20px;
  color: #f8f8ff;
  background: #20233c;
}
.brand { display: flex; align-items: center; gap: 10px; color: inherit; font-size: 19px; font-weight: 750; letter-spacing: -.5px; text-decoration: none; }
.brand-mark { display: grid; width: 34px; height: 34px; place-items: center; border-radius: 11px; color: #fff; background: #8174e2; font-size: 18px; }
.sidebar-label { margin: 43px 10px 12px; color: #8589a4; font-size: 10px; font-weight: 750; letter-spacing: 1.4px; }
.side-nav { display: grid; gap: 7px; }
.side-nav a { display: flex; align-items: center; gap: 12px; min-height: 43px; padding: 0 11px; border-radius: 9px; color: #b7b9ca; font-size: 13px; text-decoration: none; }
.side-nav a span { width: 18px; text-align: center; font-size: 17px; }
.side-nav a.active, .side-nav a:hover { color: #fff; background: #333651; }
.side-nav small { margin-left: auto; color: #aaaeca; }
.sidebar-footer { margin-top: auto; }
.connection-card { display: flex; align-items: center; gap: 11px; margin-bottom: 20px; padding: 13px 10px; border: 1px solid #3a3d56; border-radius: 10px; }
.connection-dot { width: 8px; height: 8px; border-radius: 50%; background: #5bcc9b; box-shadow: 0 0 0 4px rgb(91 204 155 / 12%); }
.connection-card strong, .connection-card small, .user-name strong, .user-name small { display: block; }
.connection-card strong { font-size: 11px; }
.connection-card small { margin-top: 4px; color: #999db5; font-size: 10px; }
.user-chip { display: flex; align-items: center; gap: 10px; padding: 13px 4px 0; border-top: 1px solid #393c55; }
.avatar { display: grid; width: 36px; height: 36px; flex: 0 0 auto; place-items: center; border-radius: 50%; color: #5549ae; background: #e6e2ff; font-size: 12px; font-weight: 750; }
.user-name { min-width: 0; }
.user-name strong { overflow: hidden; max-width: 155px; color: #f5f5fc; font-size: 12px; text-overflow: ellipsis; white-space: nowrap; }
.user-name small { overflow: hidden; max-width: 155px; margin-top: 4px; color: #9da0b7; font-size: 10px; text-overflow: ellipsis; white-space: nowrap; }
.main-content { max-width: 1640px; min-height: 100vh; margin-left: 248px; padding: 36px clamp(24px, 4vw, 58px) 52px; }
.topbar { display: flex; align-items: center; justify-content: space-between; gap: 22px; margin-bottom: 26px; }
.eyebrow { color: #989bae; font-size: 10px; font-weight: 750; letter-spacing: 1.15px; }
.topbar h1 { margin: 7px 0 0; color: #282b43; font-size: 27px; letter-spacing: -.75px; }
.topbar-actions { display: flex; align-items: end; gap: 10px; }
.room-select-label { display: grid; gap: 5px; color: var(--muted); font-size: 10px; font-weight: 650; }
.room-select-label select { min-width: 165px; }
.room-select-label select, .filter-field select { min-height: 38px; padding: 0 31px 0 10px; border: 1px solid #e6e6ee; border-radius: 8px; color: #454960; background: #fff; font-size: 12px; }
.button { display: inline-flex; min-height: 38px; align-items: center; justify-content: center; gap: 7px; padding: 0 14px; border: 1px solid transparent; border-radius: 8px; cursor: pointer; font-size: 12px; font-weight: 650; transition: background .15s, transform .15s; }
.button:disabled { cursor: wait; opacity: .6; }
.button-secondary { border-color: #e4e4ec; color: #51546b; background: #fff; }
.button-secondary:hover { background: #f7f6fc; }
.button-quiet { color: #6d7084; background: transparent; }
.button-quiet:hover { background: #ececf4; }
.button-primary { color: #fff; background: var(--purple); }
.button-primary:hover { background: #6659c4; }
.panel { border: 1px solid #edecf3; border-radius: 13px; background: var(--surface); box-shadow: 0 4px 18px rgb(39 41 74 / 3%); }
.room-card { display: flex; align-items: center; gap: 17px; min-height: 119px; padding: 20px 24px; }
.room-card-icon { display: grid; width: 48px; height: 48px; flex: 0 0 auto; place-items: center; border-radius: 13px; color: #6c60ca; background: #f0edff; font-size: 23px; }
.room-card-main { min-width: 0; }
.room-card-main h2 { overflow: hidden; margin: 5px 0 5px; color: #2f3249; font-size: 19px; text-overflow: ellipsis; white-space: nowrap; }
.room-id { color: #9295a6; font-size: 10px; }
.room-id code { color: #707389; font-size: 10px; }
.room-metadata { display: grid; gap: 7px; margin-left: auto; color: #888b9c; font-size: 11px; text-align: right; }
.room-metadata strong { color: #484b62; font-size: 13px; }
.summary-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 15px; margin: 17px 0; }
.summary-card { display: grid; min-height: 122px; align-content: center; gap: 7px; padding: 18px; }
.summary-label, .summary-detail { color: #8d90a1; font-size: 11px; }
.summary-value { color: #34374e; font-size: 23px; letter-spacing: -.6px; }
.summary-card.violet { border-top: 2px solid #8376e2; }
.summary-card.amber { border-top: 2px solid #e6aa53; }
.summary-card.green { border-top: 2px solid #52bd8b; }
.summary-card.rose { border-top: 2px solid #e3768a; }
.summary-card.blue { border-top: 2px solid #679cd5; }
.dashboard-grid { display: grid; grid-template-columns: minmax(0, 1.9fr) minmax(270px, .9fr); align-items: start; gap: 17px; margin-top: 17px; }
.expenses-panel, .members-panel { min-width: 0; padding: 22px; }
.section-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 18px; }
.section-heading h2 { margin: 5px 0 4px; color: #30334b; font-size: 18px; letter-spacing: -.35px; }
.section-heading p { margin: 0; color: #9295a5; font-size: 11px; }
.record-count { padding: 6px 9px; border-radius: 7px; color: #7165c7; background: #f1efff; font-size: 10px; font-weight: 700; white-space: nowrap; }
.filters { display: flex; flex-wrap: wrap; gap: 8px; margin: 20px 0 14px; }
.search-field { display: flex; min-width: 190px; min-height: 37px; flex: 1; align-items: center; gap: 7px; padding: 0 10px; border: 1px solid #e8e8ef; border-radius: 8px; color: #9a9daf; background: #fff; }
.search-field span { font-size: 20px; }
.search-field input { width: 100%; border: 0; outline: 0; color: #41445b; background: transparent; font-size: 11px; }
.search-field input::placeholder { color: #a4a6b3; }
.filter-field select { min-height: 37px; font-size: 11px; }
.table-scroll { overflow-x: auto; }
.expense-table { width: 100%; border-collapse: collapse; text-align: left; }
.expense-table th { padding: 11px 9px; border-bottom: 1px solid #eeeef3; color: #9a9cad; font-size: 9px; font-weight: 700; letter-spacing: .3px; white-space: nowrap; }
.expense-table td { padding: 13px 9px; border-bottom: 1px solid #f1f1f5; color: #65687d; font-size: 11px; white-space: nowrap; }
.expense-table tbody tr:last-child:not(.details-row) td { border-bottom-color: #f1f1f5; }
.description-cell { display: flex; min-width: 145px; align-items: center; gap: 9px; }
.description-cell strong { overflow: hidden; max-width: 140px; color: #42455b; font-size: 11px; text-overflow: ellipsis; }
.expense-symbol { display: grid; width: 28px; height: 28px; flex: 0 0 auto; place-items: center; border-radius: 8px; color: #7165c7; background: #f1efff; font-size: 11px; font-weight: 750; }
.amount-cell { color: #3d4056 !important; font-weight: 700; }
.status-badge { display: inline-block; padding: 5px 8px; border-radius: 20px; font-size: 9px; font-weight: 700; }
.status-paid { color: #27835d; background: #e6f7ee; }
.status-partial { color: #9b6b18; background: #fff5df; }
.status-unpaid { color: #b44f62; background: #fff0f2; }
.details-button { padding: 5px 8px; border: 0; border-radius: 6px; color: #6e63c1; background: #f4f2ff; cursor: pointer; font-size: 10px; }
.details-row td { padding: 12px 15px; background: #faf9ff; white-space: normal; }
.details-row strong { color: #55586d; font-size: 10px; }
.share-list { display: flex; flex-wrap: wrap; gap: 7px 15px; margin-top: 7px; color: #777a8e; font-size: 10px; }
.table-footer { margin-top: 13px; color: #9497a6; font-size: 10px; }
.members-list { display: grid; }
.member-row { display: grid; grid-template-columns: 35px minmax(0, 1fr) auto; align-items: center; gap: 9px; padding: 13px 0; border-bottom: 1px solid #f0f0f4; }
.member-row:last-child { border-bottom: 0; }
.member-avatar { width: 33px; height: 33px; font-size: 10px; }
.member-main { min-width: 0; }
.member-main strong, .member-main small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.member-main strong { color: #474a60; font-size: 11px; }
.member-main small { margin-top: 4px; color: #9a9cad; font-size: 9px; }
.member-role { grid-column: 2; grid-row: 2; color: #a0a2b0; font-size: 9px; }
.member-balance { grid-column: 3; grid-row: 1 / span 2; font-size: 10px; font-weight: 700; white-space: nowrap; }
.member-balance.positive { color: #318b66; }
.member-balance.negative { color: #c45d70; }
.empty-state { display: grid; min-height: 215px; align-content: center; justify-items: center; text-align: center; }
.empty-state strong, .empty-inline { color: #51546a; font-size: 12px; }
.empty-state p { margin: 7px 0 0; color: #9698a7; font-size: 11px; }
.empty-icon { display: grid; width: 40px; height: 40px; place-items: center; margin-bottom: 11px; border-radius: 12px; color: #786dc9; background: #f3f1ff; font-size: 20px; }
.empty-inline { margin: 28px 0; color: #989aa8; text-align: center; }
.loading-state { display: flex; min-height: 72px; align-items: center; justify-content: center; gap: 10px; color: #73768b; font-size: 12px; }
.spinner { width: 19px; height: 19px; border: 2px solid #e7e4f8; border-top-color: #7669d6; border-radius: 50%; animation: spin .75s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.error-state { display: flex; align-items: center; gap: 13px; margin-bottom: 17px; padding: 15px; border: 1px solid #f2d8de; border-radius: 11px; background: #fff9fa; }
.error-icon { display: grid; width: 30px; height: 30px; flex: 0 0 auto; place-items: center; border-radius: 50%; color: #bd5368; background: #fde9ed; font-weight: 800; }
.error-state div { flex: 1; }
.error-state strong { color: #764650; font-size: 12px; }
.error-state p { margin: 4px 0 0; color: #976e75; font-size: 10px; }
.no-rooms { display: grid; min-height: 260px; place-content: center; justify-items: center; text-align: center; }
.no-rooms h2 { margin: 0; color: #46495e; font-size: 17px; }
.no-rooms p { color: #9295a5; font-size: 12px; }
.auth-page { display: grid; min-height: 100vh; place-items: center; padding: 24px; background: radial-gradient(circle at 50% 20%, #f0eeff, #f7f8fb 54%); }
.auth-card { width: min(100%, 410px); padding: 34px; }
.auth-brand { margin-bottom: 34px; color: #33364e; }
.auth-card h1 { margin: 8px 0; color: #30334b; font-size: 25px; letter-spacing: -.6px; }
.auth-card > p { margin: 0 0 24px; color: #85889a; font-size: 12px; line-height: 1.6; }
.auth-form { display: grid; gap: 14px; }
.auth-form label { display: grid; gap: 6px; color: #55586d; font-size: 11px; font-weight: 650; }
.auth-form input { width: 100%; min-height: 40px; padding: 0 11px; border: 1px solid #e5e5ed; border-radius: 8px; color: #3f4259; background: #fff; font-size: 12px; }
.auth-submit { width: 100%; margin-top: 5px; }
.auth-error { margin: 0; color: #b4485d; font-size: 11px; line-height: 1.5; }
.auth-toggle { display: block; margin: 19px auto 0; padding: 5px; border: 0; color: #7165c7; background: transparent; cursor: pointer; font-size: 11px; }
.visually-hidden { position: absolute; width: 1px; height: 1px; padding: 0; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; clip-path: inset(50%); }

@media (max-width: 1100px) {
  .sidebar { width: 218px; }
  .main-content { margin-left: 218px; padding-right: 25px; padding-left: 25px; }
  .dashboard-grid { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 760px) {
  .sidebar { position: static; width: auto; min-height: auto; padding: 14px 18px; }
  .sidebar-label, .sidebar-footer { display: none; }
  .brand { display: inline-flex; }
  .side-nav { display: flex; margin-top: 14px; }
  .side-nav a { flex: 1; justify-content: center; padding: 0 7px; font-size: 11px; }
  .side-nav a span { display: none; }
  .main-content { margin-left: 0; padding: 23px 15px 35px; }
  .topbar { align-items: flex-start; }
  .topbar h1 { font-size: 22px; }
  .topbar-actions { flex-wrap: wrap; justify-content: flex-end; }
  .room-select-label { width: 100%; }
  .room-select-label select { width: 100%; }
  .button-quiet { display: none; }
  .summary-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }
  .summary-card { min-height: 104px; padding: 13px; }
  .summary-value { font-size: 19px; }
  .room-card { align-items: flex-start; padding: 16px; }
  .room-metadata { font-size: 9px; }
  .expenses-panel, .members-panel { padding: 15px; }
}
@media (max-width: 460px) {
  .topbar { display: grid; gap: 14px; }
  .topbar-actions { justify-content: flex-start; }
  .room-select-label { width: auto; flex: 1; }
  .room-select-label select { min-width: 0; }
  .room-card-icon { width: 39px; height: 39px; }
  .room-card-main h2 { font-size: 16px; }
  .room-id code { word-break: break-all; }
  .room-metadata { margin-top: auto; }
  .filters { display: grid; grid-template-columns: 1fr 1fr; }
  .search-field { grid-column: 1 / -1; }
  .filter-field select { width: 100%; }
  .error-state { flex-wrap: wrap; }
  .error-state .button { margin-left: 43px; }
}

```

### File 5: client/src/App.jsx

```jsx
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

```

### File 6: client/src/components/ErrorMessage.jsx

```jsx
export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="error-state" role="alert">
      <span className="error-icon" aria-hidden="true">!</span>
      <div><strong>We couldn&apos;t load your room data</strong><p>{message}</p></div>
      <button className="button button-secondary" type="button" onClick={onRetry}>Retry</button>
    </div>
  )
}

```

### File 7: client/src/components/ExpenseFilters.jsx

```jsx
export default function ExpenseFilters({ categories, filters, onChange }) {
  function update(name, value) {
    onChange((current) => ({ ...current, [name]: value }))
  }

  return (
    <div className="filters" aria-label="Filter expenses">
      <label className="search-field">
        <span aria-hidden="true">⌕</span>
        <input
          type="search"
          value={filters.search}
          onChange={(event) => update('search', event.target.value)}
          placeholder="Search description or category"
          aria-label="Search expenses by description or category"
        />
      </label>
      <label className="filter-field">
        <span className="visually-hidden">Category</span>
        <select value={filters.category} onChange={(event) => update('category', event.target.value)} aria-label="Filter by category">
          <option value="">All categories</option>
          {categories.map((category) => <option key={category}>{category}</option>)}
        </select>
      </label>
      <label className="filter-field">
        <span className="visually-hidden">Payment status</span>
        <select value={filters.status} onChange={(event) => update('status', event.target.value)} aria-label="Filter by payment status">
          <option value="">All statuses</option>
          <option>Paid</option>
          <option>Partial</option>
          <option>Unpaid</option>
        </select>
      </label>
      <label className="filter-field">
        <span className="visually-hidden">Sort expenses</span>
        <select value={filters.sort} onChange={(event) => update('sort', event.target.value)} aria-label="Sort expenses">
          <option value="date-desc">Newest first</option>
          <option value="date-asc">Oldest first</option>
          <option value="amount-desc">Amount: high to low</option>
          <option value="amount-asc">Amount: low to high</option>
        </select>
      </label>
    </div>
  )
}

```

### File 8: client/src/components/ExpenseSummary.jsx

```jsx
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

```

### File 9: client/src/components/ExpenseTable.jsx

```jsx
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

```

### File 10: client/src/components/Loading.jsx

```jsx
export default function Loading() {
  return <div className="loading-state" role="status"><span className="spinner" /> Loading room data from MongoDB…</div>
}

```

### File 11: client/src/components/RoomDetails.jsx

```jsx
function formatCreatedAt(value) {
  if (!value) return 'Date unavailable'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function RoomDetails({ room }) {
  if (!room) return null
  return (
    <section className="room-card panel" aria-label="Selected room information">
      <div className="room-card-icon">⌂</div>
      <div className="room-card-main">
        <span className="eyebrow">SELECTED ROOM</span>
        <h2>{room.roomName}</h2>
        <span className="room-id">Room ID: <code>{room._id}</code></span>
      </div>
      <div className="room-metadata">
        <span><strong>{room.members?.length ?? 0}</strong> members</span>
        <span>Created {formatCreatedAt(room.createdAt)}</span>
      </div>
    </section>
  )
}

```

### File 12: client/src/components/RoomMembers.jsx

```jsx
import { initials } from './Sidebar.jsx'

export default function RoomMembers({ members, balances }) {
  const balanceByMember = new Map(balances.map((item) => [item.memberId, item.balance]))
  if (!members.length) return <p className="empty-inline">Room members will appear here.</p>

  return (
    <div className="members-list">
      {members.map((member) => {
        const balance = balanceByMember.get(member._id) ?? 0
        return (
          <article className="member-row" key={member._id}>
            <span className="avatar member-avatar">{initials(member.name)}</span>
            <span className="member-main"><strong>{member.name}</strong><small>{member.email}</small></span>
            <span className="member-role">{member.role ?? 'Member'}</span>
            <span className={`member-balance ${balance >= 0 ? 'positive' : 'negative'}`}>
              {balance >= 0 ? '+' : '−'}{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Math.abs(balance))}
            </span>
          </article>
        )
      })}
    </div>
  )
}

```

### File 13: client/src/components/RoomSelector.jsx

```jsx
export default function RoomSelector({ rooms, selectedRoomId, onChange }) {
  return (
    <label className="room-select-label">
      <span>Current room</span>
      <select value={selectedRoomId} onChange={(event) => onChange(event.target.value)} aria-label="Select a room">
        {rooms.map((room) => <option key={room._id} value={room._id}>{room.roomName}</option>)}
      </select>
    </label>
  )
}

```

### File 14: client/src/components/Sidebar.jsx

```jsx
export default function Sidebar({ user, memberCount }) {
  return (
    <aside className="sidebar">
      <a className="brand" href="#overview" aria-label="SmartRoom home">
        <span className="brand-mark">S</span><span>smartroom</span>
      </a>
      <p className="sidebar-label">WORKSPACE</p>
      <nav className="side-nav" aria-label="Dashboard">
        <a className="active" href="#overview"><span>⌂</span> Overview</a>
        <a href="#members"><span>♧</span> Roommates <small>{memberCount}</small></a>
        <a href="#expenses"><span>▤</span> Expenses</a>
      </nav>
      <div className="sidebar-footer">
        <div className="connection-card">
          <span className="connection-dot" />
          <span><strong>MongoDB connected</strong><small>Live room records</small></span>
        </div>
        <div className="user-chip">
          <span className="avatar">{initials(user?.name)}</span>
          <span className="user-name"><strong>{user?.name}</strong><small>{user?.email}</small></span>
        </div>
      </div>
    </aside>
  )
}

export function initials(name = '') {
  return name.split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase() || '?'
}

```

### File 15: client/src/hooks/useRoomData.js

```js
import { useCallback, useEffect, useState } from 'react'
import { getRoom, getRoomBalances, getRoomExpenses, getRooms } from '../services/api.js'

export default function useRoomData(token) {
  const [rooms, setRooms] = useState([])
  const [selectedRoomId, setSelectedRoomId] = useState('')
  const [room, setRoom] = useState(null)
  const [expenses, setExpenses] = useState([])
  const [balanceSummary, setBalanceSummary] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const refresh = useCallback(() => setReloadKey((key) => key + 1), [])

  useEffect(() => {
    let active = true
    if (!token) {
      setRooms([])
      setSelectedRoomId('')
      setRoom(null)
      setExpenses([])
      setBalanceSummary(null)
      setError('')
      return undefined
    }

    setLoading(true)
    setError('')
    getRooms()
      .then(({ rooms: fetchedRooms }) => {
        if (!active) return
        const safeRooms = fetchedRooms ?? []
        setRooms(safeRooms)
        const selected = safeRooms.some((item) => item._id === selectedRoomId)
          ? selectedRoomId
          : safeRooms[0]?._id ?? ''
        if (selected !== selectedRoomId) {
          setSelectedRoomId(selected)
          if (!selected) {
            setRoom(null)
            setExpenses([])
            setBalanceSummary(null)
          }
          return
        }
        if (!selected) {
          setRoom(null)
          setExpenses([])
          setBalanceSummary(null)
          setLoading(false)
          return
        }
        return Promise.all([
          getRoom(selected),
          getRoomExpenses(selected),
          getRoomBalances(selected),
        ]).then(([roomData, expenseData, balanceData]) => {
          if (!active) return
          setRoom(roomData.room)
          setExpenses(expenseData.expenses ?? [])
          setBalanceSummary(balanceData)
          setLoading(false)
        })
      })
      .catch((requestError) => {
        if (!active) return
        setError(requestError.message || 'Unable to load room data.')
        setLoading(false)
      })

    return () => { active = false }
  }, [token, selectedRoomId, reloadKey])

  useEffect(() => {
    if (!token) return undefined
    const handleDataChanged = () => refresh()
    window.addEventListener('smartroom:data-changed', handleDataChanged)
    return () => window.removeEventListener('smartroom:data-changed', handleDataChanged)
  }, [token, refresh])

  return {
    rooms,
    selectedRoomId,
    setSelectedRoomId,
    room,
    expenses,
    balanceSummary,
    loading,
    error,
    refresh,
  }
}

```

### File 16: client/src/index.css

```css
:root {
  font-family: Inter, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  color: #34384f;
  background: #f5f6fa;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  font-weight: 400;
}

* { box-sizing: border-box; }

html { min-width: 320px; min-height: 100%; scroll-behavior: smooth; }
body { min-width: 320px; min-height: 100vh; margin: 0; }
button, input, select { font: inherit; }
button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible {
  outline: 3px solid rgb(129 120 231 / 35%);
  outline-offset: 2px;
}
::selection { background: #e5e1ff; color: #292d48; }

```

### File 17: client/src/main.jsx

```jsx
import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

```

### File 18: client/src/services/api.js

```js
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 12000,
})

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('smartroom_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message
      || (error.code === 'ECONNABORTED'
        ? 'The SmartRoom server took too long to respond.'
        : 'Unable to reach the SmartRoom server. Check that the backend is running.')
    return Promise.reject(Object.assign(new Error(message), {
      status: error.response?.status,
      cause: error,
    }))
  },
)

export async function login(credentials) {
  return (await api.post('/auth/login', credentials)).data
}

export async function register(details) {
  return (await api.post('/auth/register', details)).data
}

export async function getProfile() {
  return (await api.get('/auth/profile')).data
}

export async function getRooms() {
  return (await api.get('/rooms')).data
}

export async function getRoom(roomId) {
  return (await api.get(`/rooms/${encodeURIComponent(roomId)}`)).data
}

export async function getRoomExpenses(roomId) {
  return (await api.get(`/expenses/room/${encodeURIComponent(roomId)}`)).data
}

export async function getRoomBalances(roomId) {
  return (await api.get(`/expenses/room/${encodeURIComponent(roomId)}/balances`)).data
}

```

### File 19: client/src/utils/expenseCalculations.js

```js
function roundCurrency(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function calculateMemberBalances(members, expenses) {
  const balances = new Map(members.map((member) => [String(member._id ?? member.id), 0]))

  for (const expense of expenses) {
    const payerId = String(expense.paidBy?._id ?? expense.paidBy)
    for (const share of expense.shares ?? []) {
      const memberId = String(share.member?._id ?? share.member)
      if (memberId !== payerId && !share.paid && balances.has(memberId) && balances.has(payerId)) {
        const cents = Math.round(Number(share.amount) * 100)
        balances.set(payerId, balances.get(payerId) + cents)
        balances.set(memberId, balances.get(memberId) - cents)
      }
    }
  }

  return members.map((member) => ({
    memberId: String(member._id ?? member.id),
    balance: balances.get(String(member._id ?? member.id)) / 100,
  }))
}

export function calculateExpenseSummary(expenses, members) {
  const summary = expenses.reduce((result, expense) => {
    result.total += Number(expense.amount) || 0
    for (const share of expense.shares ?? []) {
      const amount = Number(share.amount) || 0
      if (share.paid) {
        result.paidShareCount += 1
        result.paidShareAmount += amount
      } else {
        result.unpaidShareCount += 1
        result.unpaidShareAmount += amount
      }
    }
    return result
  }, {
    total: 0,
    paidShareCount: 0,
    paidShareAmount: 0,
    unpaidShareCount: 0,
    unpaidShareAmount: 0,
  })

  return {
    total: roundCurrency(summary.total),
    expenseCount: expenses.length,
    unpaidTotal: roundCurrency(summary.unpaidShareAmount),
    paidShareCount: summary.paidShareCount,
    paidShareAmount: roundCurrency(summary.paidShareAmount),
    unpaidShareCount: summary.unpaidShareCount,
    unpaidShareAmount: roundCurrency(summary.unpaidShareAmount),
    balances: calculateMemberBalances(members, expenses),
  }
}

export function getExpensePaymentStatus(expense) {
  const shares = expense.shares ?? []
  if (shares.length === 0) return 'Unpaid'
  const paidCount = shares.filter((share) => share.paid).length
  if (paidCount === shares.length) return 'Paid'
  return paidCount === 0 ? 'Unpaid' : 'Partial'
}

```

### File 20: client/src/utils/expenseCalculations.test.js

```js
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  calculateExpenseSummary,
  calculateMemberBalances,
  getExpensePaymentStatus,
} from './expenseCalculations.js'

test('calculates SmartRoom member net balances from unpaid shares', () => {
  const result = calculateMemberBalances(
    [{ _id: 'payer' }, { _id: 'roommate' }],
    [{
      paidBy: { _id: 'payer' },
      shares: [
        { member: { _id: 'payer' }, amount: 40, paid: true },
        { member: { _id: 'roommate' }, amount: 60, paid: false },
      ],
    }],
  )
  assert.deepEqual(result, [
    { memberId: 'payer', balance: 60 },
    { memberId: 'roommate', balance: -60 },
  ])
})

test('summarizes expense and settled share amounts', () => {
  const summary = calculateExpenseSummary(
    [{
      amount: 12,
      paidBy: 'payer',
      shares: [
        { member: 'payer', amount: 6, paid: true },
        { member: 'roommate', amount: 6, paid: false },
      ],
    }],
    [{ id: 'payer' }, { id: 'roommate' }],
  )
  assert.equal(summary.total, 12)
  assert.equal(summary.expenseCount, 1)
  assert.equal(summary.paidShareAmount, 6)
  assert.equal(summary.unpaidShareAmount, 6)
})

test('distinguishes paid, partial, and unpaid expense rows', () => {
  assert.equal(getExpensePaymentStatus({ shares: [{ paid: true }] }), 'Paid')
  assert.equal(getExpensePaymentStatus({ shares: [{ paid: true }, { paid: false }] }), 'Partial')
  assert.equal(getExpensePaymentStatus({ shares: [{ paid: false }] }), 'Unpaid')
})

```

### File 21: server/.env.example

```dotenv
MONGO_URI=
JWT_SECRET=
PORT=5000
CLIENT_URL=http://localhost:5173

```

### File 22: server/config/db.js

```js
const mongoose = require('mongoose');

async function connectDB() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not configured. Copy .env.example to .env and set it.');
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB.');
}

module.exports = connectDB;

```

### File 23: server/controllers/authController.js

```js
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function toSafeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

function issueToken(user) {
  return jwt.sign({ userId: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: '1d' });
}

async function register(req, res) {
  const { name, email, password } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim()
    || typeof email !== 'string' || !email.trim()
    || typeof password !== 'string' || !password) {
    throw new AppError(400, 'Name, email, and password are required.');
  }
  if (name.trim().length > 100) throw new AppError(400, 'Name must be 100 characters or fewer.');
  const normalizedEmail = email.trim().toLowerCase();
  if (!EMAIL_PATTERN.test(normalizedEmail)) throw new AppError(400, 'Enter a valid email address.');
  if (password.length < 8) throw new AppError(400, 'Password must be at least 8 characters.');

  try {
    const user = await User.create({ name: name.trim(), email: normalizedEmail, password });
    return res.status(201).json({
      message: 'Registration successful.',
      token: issueToken(user),
      user: toSafeUser(user),
    });
  } catch (error) {
    if (error.code === 11000) throw new AppError(409, 'An account with this email already exists.');
    throw error;
  }
}

async function login(req, res) {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
    throw new AppError(400, 'Email and password are required.');
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError(401, 'Invalid email or password.');
  }
  return res.json({ message: 'Login successful.', token: issueToken(user), user: toSafeUser(user) });
}

async function getProfile(req, res) {
  const user = await User.findById(req.userId);
  if (!user) throw new AppError(404, 'User profile not found.');
  return res.json({ user: toSafeUser(user) });
}

module.exports = { getProfile, login, register };

```

### File 24: server/controllers/expenseController.js

```js
const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const Room = require('../models/Room');
const AppError = require('../utils/AppError');
const { calculateBalances } = require('../utils/expenseSplit');

async function findAuthorizedRoom(roomId, userId) {
  if (!mongoose.isValidObjectId(roomId)) throw new AppError(400, 'Invalid room ID.');
  const room = await Room.findOne({ _id: roomId, members: userId });
  if (!room) throw new AppError(404, 'Room not found.');
  return room;
}

async function getRoomExpenses(req, res) {
  const room = await findAuthorizedRoom(req.params.roomId, req.userId);
  const expenses = await Expense.find({ room: room._id })
    .sort({ date: -1, createdAt: -1 })
    .populate('paidBy', 'name email')
    .populate('shares.member', 'name email');
  return res.json({ expenses });
}

async function getRoomBalances(req, res) {
  const room = await findAuthorizedRoom(req.params.roomId, req.userId);
  const expenses = await Expense.find({ room: room._id })
    .select('amount paidBy shares')
    .populate('paidBy', 'name')
    .populate('shares.member', 'name');
  const balances = calculateBalances(room.members, expenses);
  const total = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const unpaidTotal = expenses.reduce(
    (sum, expense) => sum + expense.shares.reduce(
      (shareTotal, share) => shareTotal + (share.paid ? 0 : share.amount),
      0,
    ),
    0,
  );
  return res.json({
    balances,
    total: Math.round(total * 100) / 100,
    expenseCount: expenses.length,
    unpaidTotal: Math.round(unpaidTotal * 100) / 100,
  });
}

module.exports = { getRoomBalances, getRoomExpenses };

```

### File 25: server/controllers/roomController.js

```js
const mongoose = require('mongoose');
const Room = require('../models/Room');
const AppError = require('../utils/AppError');

function publicRoom(room) {
  const object = room.toObject();
  const creatorId = String(object.createdBy?._id ?? object.createdBy);
  return {
    ...object,
    members: (object.members ?? []).map((member) => ({
      ...member,
      role: String(member._id) === creatorId ? 'Organizer' : 'Member',
    })),
  };
}

async function getRooms(req, res) {
  const rooms = await Room.find({ members: req.userId })
    .sort({ createdAt: -1 })
    .populate('createdBy', 'name email')
    .populate('members', 'name email createdAt');
  return res.json({ rooms: rooms.map(publicRoom) });
}

async function getRoom(req, res) {
  const { roomId } = req.params;
  if (!mongoose.isValidObjectId(roomId)) throw new AppError(400, 'Invalid room ID.');
  const room = await Room.findOne({ _id: roomId, members: req.userId })
    .populate('createdBy', 'name email')
    .populate('members', 'name email createdAt');
  if (!room) throw new AppError(404, 'Room not found.');
  return res.json({ room: publicRoom(room) });
}

module.exports = { getRoom, getRooms };

```

### File 26: server/middleware/authMiddleware.js

```js
const jwt = require('jsonwebtoken');

function authenticateToken(req, res, next) {
  const authorization = req.get('Authorization');
  if (!authorization) {
    return res.status(401).json({ message: 'Authorization token is required.' });
  }

  const [scheme, token, ...extraParts] = authorization.trim().split(/\s+/);
  if (!scheme || scheme.toLowerCase() !== 'bearer' || !token || extraParts.length > 0) {
    return res.status(401).json({ message: 'Authorization header must use the Bearer token format.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (typeof decoded === 'string' || typeof decoded.userId !== 'string') {
      return res.status(401).json({ message: 'Invalid or expired token.' });
    }
    req.userId = decoded.userId;
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}

module.exports = authenticateToken;

```

### File 27: server/models/Expense.js

```js
const mongoose = require('mongoose');

const expenseShareSchema = new mongoose.Schema(
  {
    member: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true, min: 0 },
    paid: { type: Boolean, default: false },
    paidAt: { type: Date, default: null },
  },
  { _id: false },
);

const expenseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    amount: { type: Number, required: true, min: 0.01 },
    category: {
      type: String,
      required: true,
      enum: ['Rent', 'Groceries', 'Electricity', 'Wi-Fi', 'Maintenance', 'Other'],
    },
    paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true, index: true },
    splitType: { type: String, enum: ['equal', 'unequal'], default: 'equal', required: true },
    shares: {
      type: [expenseShareSchema],
      required: true,
      validate: {
        validator(shares) {
          return Array.isArray(shares) && shares.length > 0;
        },
        message: 'Expense shares are required.',
      },
    },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

module.exports = mongoose.models.Expense || mongoose.model('Expense', expenseSchema);

```

### File 28: server/models/Room.js

```js
const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    roomName: { type: String, required: true, trim: true, maxlength: 100 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true },
);

roomSchema.index({ members: 1, createdAt: -1 });

module.exports = mongoose.models.Room || mongoose.model('Room', roomSchema);

```

### File 29: server/models/User.js

```js
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    password: { type: String, required: true, minlength: 8, select: false },
  },
  { timestamps: true },
);

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.models.User || mongoose.model('User', userSchema);

```

### File 30: server/package.json

```json
{
  "name": "smartroom-exp8-server",
  "version": "1.0.0",
  "private": true,
  "description": "Authenticated MongoDB read APIs for SmartRoom Experiment 8",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "node --watch server.js",
    "test": "node --test"
  },
  "type": "commonjs",
  "dependencies": {
    "bcryptjs": "^3.0.3",
    "cors": "^2.8.6",
    "dotenv": "^18.0.10",
    "express": "^5.3.0",
    "jsonwebtoken": "^9.0.3",
    "mongoose": "^9.13.6"
  }
}

```

### File 31: server/routes/authRoutes.js

```js
const express = require('express');
const authController = require('../controllers/authController');
const authenticateToken = require('../middleware/authMiddleware');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.post('/register', asyncHandler(authController.register));
router.post('/login', asyncHandler(authController.login));
router.get('/profile', authenticateToken, asyncHandler(authController.getProfile));

module.exports = router;

```

### File 32: server/routes/expenseRoutes.js

```js
const express = require('express');
const expenseController = require('../controllers/expenseController');
const authenticateToken = require('../middleware/authMiddleware');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticateToken);
router.get('/room/:roomId/balances', asyncHandler(expenseController.getRoomBalances));
router.get('/room/:roomId', asyncHandler(expenseController.getRoomExpenses));

module.exports = router;

```

### File 33: server/routes/roomRoutes.js

```js
const express = require('express');
const roomController = require('../controllers/roomController');
const authenticateToken = require('../middleware/authMiddleware');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticateToken);
router.get('/', asyncHandler(roomController.getRooms));
router.get('/:roomId', asyncHandler(roomController.getRoom));

module.exports = router;

```

### File 34: server/server.js

```js
require('dotenv').config();

const cors = require('cors');
const express = require('express');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const expenseRoutes = require('./routes/expenseRoutes');
const roomRoutes = require('./routes/roomRoutes');

const app = express();
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('This frontend origin is not allowed by CORS.'));
  },
}));
app.use(express.json({ limit: '20kb' }));
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/expenses', expenseRoutes);
app.use((req, res) => res.status(404).json({ message: 'API route not found.' }));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request body must contain valid JSON.' });
  }
  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: Object.values(error.errors).map((item) => item.message).join(' ') });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ message: 'A supplied ID or value is invalid.' });
  }
  const status = Number.isInteger(error.status) ? error.status : 500;
  if (status >= 500) console.error(error);
  return res.status(status).json({
    message: status >= 500 ? 'An unexpected server error occurred.' : error.message,
  });
});

async function startServer() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET is required and must contain at least 32 characters.');
  }
  await connectDB();
  const port = Number(process.env.PORT) || 5000;
  return app.listen(port, () => console.log(`SmartRoom API is listening on port ${port}.`));
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Unable to start SmartRoom API:', error.message);
    process.exitCode = 1;
  });
}

module.exports = { app, startServer };

```

### File 35: server/tests/api.test.js

```js
const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const jwt = require('jsonwebtoken');
const { app } = require('../server');

let server;
let baseUrl;
let token;

before(async () => {
  process.env.JWT_SECRET = 'test-only-secret-that-is-at-least-32-characters';
  token = jwt.sign({ userId: '507f1f77bcf86cd799439011' }, process.env.JWT_SECRET);
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test('health endpoint responds without a database connection', async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
});

test('private room list requires a JWT', async () => {
  const response = await fetch(`${baseUrl}/api/rooms`);
  assert.equal(response.status, 401);
  assert.match((await response.json()).message, /token is required/i);
});

test('private expense reads require a JWT', async () => {
  const response = await fetch(`${baseUrl}/api/expenses/room/507f1f77bcf86cd799439011`);
  assert.equal(response.status, 401);
  assert.match((await response.json()).message, /token is required/i);
});

test('room-specific reads reject malformed room IDs before querying MongoDB', async () => {
  const response = await fetch(`${baseUrl}/api/expenses/room/not-an-object-id`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).message, /invalid room id/i);
});

```

### File 36: server/tests/expenseSplit.test.js

```js
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { calculateBalances } = require('../utils/expenseSplit');

test('uses the SmartRoom unsettled-share net balance formula', () => {
  const balances = calculateBalances(
    ['payer', 'roommate'],
    [{
      paidBy: 'payer',
      shares: [
        { member: 'payer', amount: 40, paid: true },
        { member: 'roommate', amount: 60, paid: false },
      ],
    }],
  );
  assert.deepEqual(balances, [
    { memberId: 'payer', balance: 60 },
    { memberId: 'roommate', balance: -60 },
  ]);
});

test('ignores settled shares and rounds balances in cents', () => {
  const balances = calculateBalances(
    ['payer', 'roommate'],
    [{
      paidBy: 'payer',
      shares: [
        { member: 'payer', amount: 0.34, paid: true },
        { member: 'roommate', amount: 0.33, paid: true },
      ],
    }],
  );
  assert.deepEqual(balances, [
    { memberId: 'payer', balance: 0 },
    { memberId: 'roommate', balance: 0 },
  ]);
});

```

### File 37: server/utils/AppError.js

```js
class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

module.exports = AppError;

```

### File 38: server/utils/asyncHandler.js

```js
function asyncHandler(handler) {
  return function handleAsync(req, res, next) {
    return Promise.resolve(handler(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;

```

### File 39: server/utils/expenseSplit.js

```js
const AppError = require('./AppError');

function toCents(value, label) {
  const amount = Number(value);
  const scaledAmount = amount * 100;
  const roundedCents = Math.round(scaledAmount);
  if (!Number.isFinite(amount) || amount < 0 || !Number.isSafeInteger(roundedCents)
    || Math.abs(scaledAmount - roundedCents) > 1e-7) {
    throw new AppError(400, `${label} must be a valid amount with at most two decimal places.`);
  }
  return roundedCents;
}

function calculateBalances(memberIds, expenses) {
  const balances = new Map(memberIds.map((member) => [String(member), 0]));

  for (const expense of expenses) {
    const payerId = String(expense.paidBy?._id ?? expense.paidBy);
    for (const share of expense.shares) {
      const memberId = String(share.member?._id ?? share.member);
      if (memberId !== payerId && !share.paid && balances.has(memberId) && balances.has(payerId)) {
        const shareCents = toCents(share.amount, 'Share amount');
        balances.set(payerId, balances.get(payerId) + shareCents);
        balances.set(memberId, balances.get(memberId) - shareCents);
      }
    }
  }

  return memberIds.map((member) => ({
    memberId: String(member),
    balance: balances.get(String(member)) / 100,
  }));
}

module.exports = { calculateBalances };

```

## Output
After authentication, the dashboard displays rooms and the selected room's members, expenses, and balance summary. Users can switch rooms, search and filter expense records, change sorting, and refresh the view. Loading, empty, and request-error states are also presented. No execution screenshot is included in this README.

## Result
Authenticated MongoDB records were retrieved through Express and Mongoose endpoints and displayed dynamically in React, with room-membership checks and data-view controls.

## Date of Submission
20/12/2026
