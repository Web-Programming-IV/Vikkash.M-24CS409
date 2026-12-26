# EXPERIMENT 09

## Title
Advanced Data Operations with MongoDB

## Aim
To extend SmartRoom with authenticated, room-scoped MongoDB aggregation reports, indexed expense queries, filtering, sorting, pagination, and query-plan diagnostics using the existing Room, User, Expense, and share schema.

## Algorithm
1. Load the server environment, validate the JWT configuration, connect to the MongoDB URI used by the SmartRoom database, and create or verify the declared Expense indexes.
2. Authenticate a user with the existing email/password pattern and issue a JWT; require a valid bearer token for room and analytics endpoints.
3. Find only rooms that contain the authenticated user before returning room or financial information.
4. Match expenses for the selected room and aggregate total amount, count, and average.
5. Group room expenses by payer and use `$lookup` to resolve payer names; unwind each expense share and group allocated, paid, and unpaid member totals.
6. Group expenses by category and calendar month, and group shares by their paid state.
7. Validate the requested category, inclusive date range, paid-share filter, sort field, sort order, page, and page size against explicit allowlists and limits.
8. Apply the validated MongoDB filter, sort, `countDocuments`, `skip`, and `limit`; populate only the payer/member display names returned by the existing schema.
9. Run `explain('executionStats')` on an authorized filtered query and return actual plan and execution statistics together with the installed index catalog.
10. Render the returned room aggregates and paginated records in React, with authentication, loading, empty, and error states.

## Software Required
Node.js 20.19+ (or a compatible newer release), npm, MongoDB 7 or newer, Express.js, Mongoose, React, Vite, Axios, JSON Web Token, bcryptjs, and a modern web browser. The server test suite uses `mongodb-memory-server` to run against a temporary isolated MongoDB instance.

## Program
EXP 9 is an independent read/analytics application that follows the EXP 8 User, Room, and Expense schema. Set `server/.env` to the same MongoDB connection string used by EXP 8 so this dashboard reads the SmartRoom data; keep credentials and JWT secrets only in ignored `.env` files. The test suite creates its own temporary database and does not change the configured SmartRoom database.

Implemented API routes are `GET /api/health`, `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/profile`, `GET /api/rooms`, `GET /api/analytics/rooms/:roomId/summary`, `GET /api/analytics/rooms/:roomId/expenses`, `GET /api/analytics/rooms/:roomId/expenses/explain`, and `GET /api/analytics/rooms/:roomId/indexes`. Private room routes require a JWT and room membership. Expense filters accept `category`, `startDate`, `endDate`, `paid`, `sortBy=date|amount`, `sortOrder=asc|desc`, `page`, and `pageSize` (maximum 100).

From a VS Code PowerShell terminal, run these commands from the repository root to recreate the EXP 9 directories if needed:

```powershell
$exp9 = "C:\Users\vikka\OneDrive\Desktop\vikproject\Vikkash.M-24CS409\24CS409- Web Programming IV\EXP 9"
New-Item -ItemType Directory -Force -Path `
  "$exp9\client\src\components", `
  "$exp9\client\src\services", `
  "$exp9\server\config", `
  "$exp9\server\controllers", `
  "$exp9\server\middleware", `
  "$exp9\server\models", `
  "$exp9\server\routes", `
  "$exp9\server\services", `
  "$exp9\server\tests", `
  "$exp9\server\utils"
```

Install backend dependencies and create a local environment file. Open it and set `MONGO_URI` to the same URI used by EXP 8, plus a private random JWT secret of at least 32 characters. Do not commit `.env`:

```powershell
Set-Location "$exp9\server"
npm install
Copy-Item .env.example .env
node -p "require('crypto').randomBytes(32).toString('hex')"
notepad .env
```

Start the backend in this terminal after saving `.env`:

```powershell
npm run dev
```

In a second VS Code terminal, install and start the frontend:

```powershell
Set-Location "$exp9\client"
npm install
Copy-Item .env.example .env
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). Sign in with an account in the configured SmartRoom database. A newly registered account must first be added to a room using the room-management workflow from the earlier experiment before it has room analytics to view.

Run the automated server tests in a third terminal. These use a disposable in-memory MongoDB database and seed only test users, a room, and four test expenses:

```powershell
Set-Location "$exp9\server"
npm test
```

Check the application API and database connection after starting the backend:

```powershell
Invoke-RestMethod -Uri 'http://localhost:5000/api/health'
```

Expected health response is `status: ok` and `database: connected`. To verify the authenticated endpoints, replace the placeholders with an existing account’s credentials; this request does not store them in the project:

```powershell
$body = @{ email = 'YOUR_ACCOUNT_EMAIL'; password = 'YOUR_ACCOUNT_PASSWORD' } | ConvertTo-Json
$session = Invoke-RestMethod -Uri 'http://localhost:5000/api/auth/login' -Method Post -ContentType 'application/json' -Body $body
$headers = @{ Authorization = "Bearer $($session.token)" }
$rooms = Invoke-RestMethod -Uri 'http://localhost:5000/api/rooms' -Headers $headers
$roomId = $rooms.rooms[0].id
Invoke-RestMethod -Uri "http://localhost:5000/api/analytics/rooms/$roomId/summary" -Headers $headers
Invoke-RestMethod -Uri "http://localhost:5000/api/analytics/rooms/$roomId/expenses/explain" -Headers $headers
Invoke-RestMethod -Uri "http://localhost:5000/api/analytics/rooms/$roomId/indexes" -Headers $headers
```

The `Program` listings below include every EXP 9 implementation, test, package manifest, environment example, Vite configuration, and ignore configuration file. Generated `node_modules`, `dist`, lockfiles, and real `.env` files are intentionally not embedded.
### File 1: .gitignore

```gitignore
**/node_modules/
**/dist/
**/.env
**/coverage/
```

### File 2: client/.env.example

```dotenv
VITE_API_URL=http://localhost:5000/api
```

### File 3: client/index.html

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#20233c" />
    <title>SmartRoom | MongoDB Analytics</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

### File 4: client/package.json

```json
{
  "name": "smartroom-exp9-client",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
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

### File 5: client/src/App.css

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
.sidebar { position: fixed; inset: 0 auto 0 0; z-index: 2; display: flex; width: 248px; flex-direction: column; padding: 28px 18px 20px; color: #f8f8ff; background: #20233c; }
.brand { display: flex; align-items: center; gap: 10px; color: inherit; font-size: 19px; font-weight: 750; letter-spacing: -.5px; text-decoration: none; }
.brand-mark { display: grid; width: 34px; height: 34px; place-items: center; border-radius: 11px; color: #fff; background: #8174e2; font-size: 18px; }
.sidebar-label { margin: 43px 10px 12px; color: #8589a4; font-size: 10px; font-weight: 750; letter-spacing: 1.4px; }
.side-nav { display: grid; gap: 7px; }
.side-nav a { display: flex; min-height: 43px; align-items: center; gap: 12px; padding: 0 11px; border-radius: 9px; color: #b7b9ca; font-size: 13px; text-decoration: none; }
.side-nav a span { width: 18px; text-align: center; font-size: 17px; }
.side-nav a.active, .side-nav a:hover { color: #fff; background: #333651; }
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
.topbar { display: flex; align-items: center; justify-content: space-between; gap: 22px; margin-bottom: 22px; }
.eyebrow { color: #989bae; font-size: 10px; font-weight: 750; letter-spacing: 1.15px; }
.topbar h1 { margin: 7px 0 0; color: #282b43; font-size: 27px; letter-spacing: -.75px; }
.topbar-actions { display: flex; align-items: end; gap: 10px; }
.room-select-label { display: grid; gap: 5px; color: var(--muted); font-size: 10px; font-weight: 650; }
.room-select-label select { min-width: 165px; }
.room-select-label select, .filter-field select, .filter-field input { min-height: 38px; padding: 0 11px; border: 1px solid #e6e6ee; border-radius: 8px; color: #454960; background: #fff; font-size: 12px; }
.button { display: inline-flex; min-height: 38px; align-items: center; justify-content: center; gap: 7px; padding: 0 14px; border: 1px solid transparent; border-radius: 8px; cursor: pointer; font-size: 12px; font-weight: 650; transition: background .15s, transform .15s; }
.button:disabled { cursor: wait; opacity: .6; }
.button-secondary { border-color: #e4e4ec; color: #51546b; background: #fff; }
.button-secondary:hover { background: #f7f6fc; }
.button-quiet { color: #6d7084; background: transparent; }
.button-quiet:hover { background: #ececf4; }
.button-primary { color: #fff; background: var(--purple); }
.button-primary:hover { background: #6659c4; }
.panel { border: 1px solid #edecf3; border-radius: 13px; background: var(--surface); box-shadow: 0 4px 18px rgb(39 41 74 / 3%); }
.room-banner { display: flex; align-items: center; gap: 16px; min-height: 108px; padding: 18px 22px; }
.room-banner-icon { display: grid; width: 45px; height: 45px; flex: 0 0 auto; place-items: center; border-radius: 13px; color: #6c60ca; background: #f0edff; font-size: 22px; }
.room-banner h2 { margin: 5px 0; color: #30334b; font-size: 18px; }
.room-banner p { margin: 0; color: #9295a5; font-size: 11px; }
.room-banner .record-count { margin-left: auto; }
.record-count { padding: 6px 9px; border-radius: 7px; color: #7165c7; background: #f1efff; font-size: 10px; font-weight: 700; white-space: nowrap; }
.summary-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin: 15px 0; }
.summary-card { display: grid; min-height: 116px; align-content: center; gap: 7px; padding: 17px; }
.summary-label, .summary-detail { color: #8d90a1; font-size: 11px; }
.summary-value { color: #34374e; font-size: 22px; letter-spacing: -.6px; }
.summary-card.violet { border-top: 2px solid #8376e2; }
.summary-card.amber { border-top: 2px solid #e6aa53; }
.summary-card.green { border-top: 2px solid #52bd8b; }
.summary-card.rose { border-top: 2px solid #e3768a; }
.summary-card.blue { border-top: 2px solid #679cd5; }
.reports-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 15px; margin-bottom: 15px; }
.analytics-panel, .expenses-panel, .database-panel { min-width: 0; padding: 20px; }
.section-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
.section-heading h2 { margin: 5px 0 4px; color: #30334b; font-size: 17px; letter-spacing: -.35px; }
.section-heading p { margin: 0; color: #9295a5; font-size: 11px; }
.bar-list { display: grid; gap: 12px; margin: 0; padding: 0; list-style: none; }
.bar-item { display: grid; gap: 5px; }
.bar-label { display: flex; justify-content: space-between; gap: 10px; color: #686b7e; font-size: 11px; }
.bar-label span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.bar-label strong { color: #45485d; white-space: nowrap; }
.bar-track { height: 7px; overflow: hidden; border-radius: 10px; background: #f0eff5; }
.bar-fill { display: block; height: 100%; border-radius: inherit; background: linear-gradient(90deg, #978ce8, #7063d0); }
.bar-item small { color: #9a9cad; font-size: 9px; }
.filters { display: flex; flex-wrap: wrap; gap: 9px; margin: 18px 0 15px; }
.filter-field { display: grid; min-width: 118px; flex: 1; gap: 5px; color: #8c8fa0; font-size: 10px; font-weight: 650; }
.filter-field select, .filter-field input { width: 100%; min-height: 36px; font-size: 11px; }
.filter-actions { display: flex; align-items: end; gap: 7px; }
.table-scroll { overflow-x: auto; }
.expense-table { width: 100%; border-collapse: collapse; text-align: left; }
.expense-table th { padding: 11px 9px; border-bottom: 1px solid #eeeef3; color: #9a9cad; font-size: 9px; font-weight: 700; letter-spacing: .3px; white-space: nowrap; }
.expense-table td { padding: 12px 9px; border-bottom: 1px solid #f1f1f5; color: #65687d; font-size: 11px; white-space: nowrap; }
.description-cell { display: flex; min-width: 145px; align-items: center; gap: 9px; }
.description-cell strong { overflow: hidden; max-width: 150px; color: #42455b; font-size: 11px; text-overflow: ellipsis; }
.expense-symbol { display: grid; width: 28px; height: 28px; flex: 0 0 auto; place-items: center; border-radius: 8px; color: #7165c7; background: #f1efff; font-size: 11px; font-weight: 750; }
.amount-cell { color: #3d4056 !important; font-weight: 700; }
.status-badge { display: inline-block; padding: 5px 8px; border-radius: 20px; font-size: 9px; font-weight: 700; }
.status-paid { color: #27835d; background: #e6f7ee; }
.status-unpaid { color: #b44f62; background: #fff0f2; }
.pagination { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 15px; color: #9295a5; font-size: 10px; }
.pagination > div { display: flex; gap: 7px; }
.database-panel { margin-top: 15px; }
.diagnostic-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
.diagnostic-card { display: grid; min-height: 70px; align-content: center; gap: 6px; padding: 11px; border: 1px solid #eeeef4; border-radius: 9px; }
.diagnostic-card span { color: #9396a5; font-size: 9px; }
.diagnostic-card strong { overflow-wrap: anywhere; color: #4c4f65; font-size: 11px; }
.index-list { display: grid; grid-column: 1 / -1; gap: 7px; padding: 12px; border-radius: 9px; background: #f8f8fb; }
.index-list strong { color: #56596d; font-size: 10px; }
.index-list code { overflow-wrap: anywhere; color: #6f7190; font-size: 10px; }
.diagnostic-note { grid-column: 1 / -1; margin: 0; color: #9295a5; font-size: 10px; }
.empty-state { display: grid; min-height: 175px; align-content: center; justify-items: center; text-align: center; }
.empty-state strong, .empty-inline { color: #989aa8; font-size: 11px; }
.empty-state p { margin: 7px 0 0; color: #9698a7; font-size: 10px; }
.empty-inline { margin: 18px 0 5px; }
.empty-icon { display: grid; width: 40px; height: 40px; place-items: center; margin-bottom: 10px; border-radius: 12px; color: #786dc9; background: #f3f1ff; font-size: 20px; }
.loading-state { display: flex; min-height: 70px; align-items: center; justify-content: center; gap: 10px; color: #73768b; font-size: 12px; }
.spinner { width: 19px; height: 19px; border: 2px solid #e7e4f8; border-top-color: #7669d6; border-radius: 50%; animation: spin .75s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.error-state { display: flex; align-items: center; gap: 13px; margin-bottom: 16px; padding: 15px; border: 1px solid #f2d8de; border-radius: 11px; background: #fff9fa; }
.error-icon { display: grid; width: 30px; height: 30px; flex: 0 0 auto; place-items: center; border-radius: 50%; color: #bd5368; background: #fde9ed; font-weight: 800; }
.error-state div { flex: 1; }
.error-state strong { color: #764650; font-size: 12px; }
.error-state p { margin: 4px 0 0; color: #976e75; font-size: 10px; }
.no-rooms { display: grid; min-height: 250px; place-content: center; justify-items: center; padding: 20px; text-align: center; }
.no-rooms h2 { margin: 0; color: #46495e; font-size: 17px; }
.no-rooms p { max-width: 420px; color: #9295a5; font-size: 12px; line-height: 1.6; }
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

@media (max-width: 1100px) {
  .sidebar { width: 218px; }
  .main-content { margin-left: 218px; padding-right: 25px; padding-left: 25px; }
  .reports-grid { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 760px) {
  .sidebar { position: static; width: auto; min-height: auto; padding: 14px 18px; }
  .sidebar-label, .sidebar-footer { display: none; }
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
  .room-banner { padding: 15px; }
  .diagnostic-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .expenses-panel, .database-panel, .analytics-panel { padding: 15px; }
}
@media (max-width: 460px) {
  .topbar { display: grid; gap: 14px; }
  .topbar-actions { justify-content: flex-start; }
  .room-select-label { width: auto; flex: 1; }
  .room-select-label select { min-width: 0; }
  .room-banner { flex-wrap: wrap; }
  .room-banner .record-count { margin-left: auto; }
  .filters { display: grid; grid-template-columns: 1fr 1fr; }
  .filter-actions { grid-column: 1 / -1; }
  .filter-actions .button { flex: 1; }
  .section-heading { align-items: flex-start; }
  .section-heading .button { flex: 0 0 auto; padding: 0 9px; font-size: 10px; }
  .pagination { align-items: flex-start; flex-direction: column; }
  .pagination > div { width: 100%; }
  .pagination .button { flex: 1; }
}
```

### File 6: client/src/App.jsx

```jsx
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
```

### File 7: client/src/components/AuthScreen.jsx

```jsx
import { useState } from 'react'

export default function AuthScreen({ onAuthenticate, error }) {
  const [mode, setMode] = useState('login')
  const [values, setValues] = useState({ name: '', email: '', password: '' })
  const [submitting, setSubmitting] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setSubmitting(true)
    await onAuthenticate(values, mode)
    setSubmitting(false)
  }

  function switchMode() {
    setMode(mode === 'login' ? 'register' : 'login')
    setValues({ name: '', email: '', password: '' })
  }

  return (
    <main className="auth-page">
      <section className="auth-card panel">
        <a className="brand auth-brand" href="#overview">
          <span className="brand-mark">S</span><span>smartroom</span>
        </a>
        <span className="eyebrow">MONGODB ANALYTICS</span>
        <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <p>Sign in to securely inspect your room’s live expense data.</p>
        <form className="auth-form" onSubmit={submit}>
          {mode === 'register' && (
            <label>
              Name
              <input
                required
                maxLength="100"
                value={values.name}
                onChange={(event) => setValues({ ...values, name: event.target.value })}
              />
            </label>
          )}
          <label>
            Email address
            <input
              required
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={(event) => setValues({ ...values, email: event.target.value })}
            />
          </label>
          <label>
            Password
            <input
              required
              type="password"
              minLength="8"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={values.password}
              onChange={(event) => setValues({ ...values, password: event.target.value })}
            />
          </label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="button button-primary auth-submit" type="submit" disabled={submitting}>
            {submitting ? 'Connecting…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>
        <button className="auth-toggle" type="button" onClick={switchMode}>
          {mode === 'login' ? 'New to SmartRoom? Create an account' : 'Already registered? Sign in'}
        </button>
      </section>
    </main>
  )
}
```

### File 8: client/src/components/BarSummary.jsx

```jsx
function currency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value ?? 0)
}

export default function BarSummary({ title, caption, rows, labelKey, amountKey }) {
  const largestAmount = Math.max(0, ...rows.map((row) => Number(row[amountKey]) || 0))

  return (
    <section className="panel analytics-panel">
      <div className="section-heading">
        <div><span className="eyebrow">AGGREGATION</span><h2>{title}</h2><p>{caption}</p></div>
        <span className="record-count">{rows.length}</span>
      </div>
      {rows.length === 0
        ? <p className="empty-inline">No records for this room yet.</p>
        : (
          <ul className="bar-list">
            {rows.map((row, index) => {
              const amount = Number(row[amountKey]) || 0
              const width = largestAmount ? Math.max((amount / largestAmount) * 100, 2) : 0
              return (
                <li className="bar-item" key={`${row[labelKey]}-${index}`}>
                  <div className="bar-label"><span>{row[labelKey]}</span><strong>{currency(amount)}</strong></div>
                  <div className="bar-track" aria-label={`${row[labelKey]} ${currency(amount)}`}>
                    <span className="bar-fill" style={{ width: `${width}%` }} />
                  </div>
                  <small>{row.expenseCount ?? row.shareCount ?? ''}{row.expenseCount !== undefined ? ' expenses' : row.shareCount !== undefined ? ' shares' : ''}</small>
                </li>
              )
            })}
          </ul>
        )}
    </section>
  )
}
```

### File 9: client/src/components/ExpenseTable.jsx

```jsx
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
```

### File 10: client/src/index.css

```css
:root {
  font-family: Inter, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  color: #34384f;
  background: #f5f6fa;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

* { box-sizing: border-box; }
html { min-width: 320px; min-height: 100%; scroll-behavior: smooth; }
body { min-width: 320px; min-height: 100vh; margin: 0; }
button, input, select { font: inherit; }
button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible { outline: 3px solid rgb(129 120 231 / 35%); outline-offset: 2px; }
::selection { background: #e5e1ff; color: #292d48; }
```

### File 11: client/src/main.jsx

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

### File 12: client/src/services/api.js

```js
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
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

export async function getRoomSummary(roomId) {
  return (await api.get(`/analytics/rooms/${encodeURIComponent(roomId)}/summary`)).data
}

export async function getRoomExpenses(roomId, filters) {
  return (await api.get(
    `/analytics/rooms/${encodeURIComponent(roomId)}/expenses`,
    { params: filters },
  )).data
}

export async function getQueryPlan(roomId, filters) {
  return (await api.get(
    `/analytics/rooms/${encodeURIComponent(roomId)}/expenses/explain`,
    { params: filters },
  )).data
}

export async function getExpenseIndexes(roomId) {
  return (await api.get(`/analytics/rooms/${encodeURIComponent(roomId)}/indexes`)).data
}
```

### File 13: client/vite.config.js

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
```

### File 14: server/.env.example

```dotenv
PORT=5000
MONGO_URI=
JWT_SECRET=replace-with-a-random-secret-at-least-32-characters-long
CLIENT_URL=http://localhost:5173
```

### File 15: server/config/db.js

```js
const mongoose = require('mongoose');
const Expense = require('../models/Expense');

async function connectDB() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not configured. Copy .env.example to .env and set it.');
  }

  await mongoose.connect(process.env.MONGO_URI);
  await Expense.createIndexes();
  console.log('Connected to MongoDB and verified the expense indexes.');
}

module.exports = connectDB;
```

### File 16: server/controllers/analyticsController.js

```js
const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const Room = require('../models/Room');
const AppError = require('../utils/AppError');
const { parseExpenseQuery } = require('../utils/expenseQuery');
const { getRoomSummary: buildRoomSummary } = require('../services/expenseAnalytics');

async function findAuthorizedRoom(roomId, userId) {
  if (!mongoose.isValidObjectId(roomId)) throw new AppError(400, 'Invalid room ID.');
  const room = await Room.findOne({ _id: roomId, members: userId }).select('_id roomName members');
  if (!room) throw new AppError(404, 'Room not found.');
  return room;
}

async function getRoomSummary(req, res) {
  const room = await findAuthorizedRoom(req.params.roomId, req.userId);
  const summary = await buildRoomSummary(room._id);
  return res.json({
    room: { id: room._id.toString(), roomName: room.roomName, memberCount: room.members.length },
    summary,
  });
}

async function getRoomExpenses(req, res) {
  if (!mongoose.isValidObjectId(req.params.roomId)) throw new AppError(400, 'Invalid room ID.');
  let options;
  try {
    options = parseExpenseQuery(req.query, req.params.roomId);
  } catch (error) {
    throw new AppError(400, error.message);
  }

  await findAuthorizedRoom(req.params.roomId, req.userId);
  const [total, expenses] = await Promise.all([
    Expense.countDocuments(options.filter),
    Expense.find(options.filter)
      .sort(options.sort)
      .skip(options.skip)
      .limit(options.pageSize)
      .populate('paidBy', 'name')
      .populate('shares.member', 'name')
      .lean(),
  ]);

  return res.json({
    expenses,
    pagination: {
      page: options.page,
      pageSize: options.pageSize,
      total,
      pageCount: Math.ceil(total / options.pageSize),
    },
    applied: {
      category: req.query.category || null,
      startDate: req.query.startDate || null,
      endDate: req.query.endDate || null,
      paid: req.query.paid || null,
      sortBy: req.query.sortBy || 'date',
      sortOrder: req.query.sortOrder || 'desc',
    },
  });
}

function findWinningIndex(plan) {
  if (!plan || typeof plan !== 'object') return null;
  if (plan.stage === 'IXSCAN') {
    return { stage: plan.stage, indexName: plan.indexName, keyPattern: plan.keyPattern };
  }

  const children = [plan.inputStage, ...(plan.inputStages ?? []), plan.queryPlan];
  for (const child of children) {
    const result = findWinningIndex(child);
    if (result) return result;
  }
  return plan.stage ? { stage: plan.stage, indexName: null, keyPattern: null } : null;
}

async function explainRoomExpenses(req, res) {
  if (!mongoose.isValidObjectId(req.params.roomId)) throw new AppError(400, 'Invalid room ID.');
  let options;
  try {
    options = parseExpenseQuery(req.query, req.params.roomId);
  } catch (error) {
    throw new AppError(400, error.message);
  }

  await findAuthorizedRoom(req.params.roomId, req.userId);
  const result = await Expense.find(options.filter)
    .sort(options.sort)
    .skip(options.skip)
    .limit(options.pageSize)
    .explain('executionStats');
  const winningPlan = result.queryPlanner?.winningPlan;
  const queryPlan = winningPlan?.queryPlan ?? winningPlan;

  return res.json({
    winningPlan: findWinningIndex(queryPlan),
    executionStats: {
      executionTimeMillis: result.executionStats?.executionTimeMillis ?? null,
      totalKeysExamined: result.executionStats?.totalKeysExamined ?? null,
      totalDocsExamined: result.executionStats?.totalDocsExamined ?? null,
      nReturned: result.executionStats?.nReturned ?? null,
    },
    note: 'These measurements describe this query on the connected database and are not benchmark guarantees.',
  });
}

async function getExpenseIndexes(req, res) {
  await findAuthorizedRoom(req.params.roomId, req.userId);
  const indexes = await Expense.collection.indexes();
  return res.json({
    indexes: indexes.map((index) => ({
      name: index.name,
      key: index.key,
      unique: Boolean(index.unique),
      sparse: Boolean(index.sparse),
    })),
  });
}

module.exports = {
  explainRoomExpenses,
  findAuthorizedRoom,
  getExpenseIndexes,
  getRoomExpenses,
  getRoomSummary,
};
```

### File 17: server/controllers/authController.js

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

### File 18: server/controllers/roomController.js

```js
const Room = require('../models/Room');

async function getRooms(req, res) {
  const rooms = await Room.find({ members: req.userId })
    .select('roomName members createdAt')
    .sort({ createdAt: -1 });

  return res.json({
    rooms: rooms.map((room) => ({
      id: room._id.toString(),
      roomName: room.roomName,
      memberCount: room.members.length,
      createdAt: room.createdAt,
    })),
  });
}

module.exports = { getRooms };
```

### File 19: server/middleware/authMiddleware.js

```js
const jwt = require('jsonwebtoken');

function authenticateToken(req, res, next) {
  const authorization = req.get('Authorization');
  if (!authorization) {
    return res.status(401).json({ message: 'Authorization token is required.' });
  }

  const [scheme, token, ...extraParts] = authorization.trim().split(/\s+/);
  if (scheme?.toLowerCase() !== 'bearer' || !token || extraParts.length > 0) {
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

### File 20: server/models/Expense.js

```js
const mongoose = require('mongoose');
const { EXPENSE_CATEGORIES } = require('../utils/expenseQuery');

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
    category: { type: String, required: true, enum: EXPENSE_CATEGORIES },
    paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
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

expenseSchema.index({ room: 1, date: -1 }, { name: 'room_date' });
expenseSchema.index({ room: 1, category: 1, date: -1 }, { name: 'room_category_date' });
expenseSchema.index({ room: 1, 'shares.paid': 1, date: -1 }, { name: 'room_paid_date' });
expenseSchema.index({ room: 1, amount: -1 }, { name: 'room_amount' });

module.exports = mongoose.models.Expense || mongoose.model('Expense', expenseSchema);
```

### File 21: server/models/Room.js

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

roomSchema.index({ members: 1, createdAt: -1 }, { name: 'room_members_created' });

module.exports = mongoose.models.Room || mongoose.model('Room', roomSchema);
```

### File 22: server/models/User.js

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

### File 23: server/package.json

```json
{
  "name": "smartroom-exp9-server",
  "version": "1.0.0",
  "private": true,
  "description": "MongoDB analytics and indexed expense queries for SmartRoom Experiment 9",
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
  },
  "devDependencies": {
    "mongodb-memory-server": "^12.1.0"
  }
}
```

### File 24: server/routes/analyticsRoutes.js

```js
const express = require('express');
const analyticsController = require('../controllers/analyticsController');
const authenticateToken = require('../middleware/authMiddleware');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticateToken);
router.get('/rooms/:roomId/expenses/explain', asyncHandler(analyticsController.explainRoomExpenses));
router.get('/rooms/:roomId/indexes', asyncHandler(analyticsController.getExpenseIndexes));
router.get('/rooms/:roomId/expenses', asyncHandler(analyticsController.getRoomExpenses));
router.get('/rooms/:roomId/summary', asyncHandler(analyticsController.getRoomSummary));

module.exports = router;
```

### File 25: server/routes/authRoutes.js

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

### File 26: server/routes/roomRoutes.js

```js
const express = require('express');
const roomController = require('../controllers/roomController');
const authenticateToken = require('../middleware/authMiddleware');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticateToken);
router.get('/', asyncHandler(roomController.getRooms));

module.exports = router;
```

### File 27: server/server.js

```js
require('dotenv').config();

const cors = require('cors');
const express = require('express');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const roomRoutes = require('./routes/roomRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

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

app.get('/api/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  return res.status(connected ? 200 : 503).json({
    status: connected ? 'ok' : 'unavailable',
    database: connected ? 'connected' : 'disconnected',
  });
});
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use((req, res) => res.status(404).json({ message: 'API route not found.' }));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request body must contain valid JSON.' });
  }
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      message: Object.values(error.errors).map((item) => item.message).join(' '),
    });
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
  const port = process.env.PORT === undefined || process.env.PORT === ''
    ? 5000
    : Number(process.env.PORT);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error('PORT must be a whole number between 0 and 65535.');
  }
  return new Promise((resolve, reject) => {
    const server = app.listen(port, () => {
      console.log(`SmartRoom API is listening on port ${server.address().port}.`);
      resolve(server);
    });
    server.once('error', reject);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Unable to start SmartRoom API:', error.message);
    process.exitCode = 1;
  });
}

module.exports = { app, startServer };
```

### File 28: server/services/expenseAnalytics.js

```js
const mongoose = require('mongoose');
const Expense = require('../models/Expense');

function buildSummaryPipelines(roomId) {
  const room = new mongoose.Types.ObjectId(roomId);
  const matchRoom = () => ({ $match: { room } });

  return {
    totals: [
      matchRoom(),
      {
        $group: {
          _id: null,
          expenseCount: { $sum: 1 },
          totalAmount: { $sum: '$amount' },
          averageAmount: { $avg: '$amount' },
        },
      },
      {
        $project: {
          _id: 0,
          expenseCount: 1,
          totalAmount: { $round: ['$totalAmount', 2] },
          averageAmount: { $round: ['$averageAmount', 2] },
        },
      },
    ],
    byPayer: [
      matchRoom(),
      {
        $group: {
          _id: '$paidBy',
          paidAmount: { $sum: '$amount' },
          expenseCount: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'payer',
        },
      },
      { $unwind: { path: '$payer', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          memberId: '$_id',
          name: { $ifNull: ['$payer.name', 'Unknown member'] },
          paidAmount: { $round: ['$paidAmount', 2] },
          expenseCount: 1,
        },
      },
      { $sort: { paidAmount: -1, name: 1 } },
    ],
    byMember: [
      matchRoom(),
      { $unwind: '$shares' },
      {
        $group: {
          _id: '$shares.member',
          allocatedAmount: { $sum: '$shares.amount' },
          paidAmount: {
            $sum: { $cond: ['$shares.paid', '$shares.amount', 0] },
          },
          unpaidAmount: {
            $sum: { $cond: ['$shares.paid', 0, '$shares.amount'] },
          },
          shareCount: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'member',
        },
      },
      { $unwind: { path: '$member', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          memberId: '$_id',
          name: { $ifNull: ['$member.name', 'Unknown member'] },
          allocatedAmount: { $round: ['$allocatedAmount', 2] },
          paidAmount: { $round: ['$paidAmount', 2] },
          unpaidAmount: { $round: ['$unpaidAmount', 2] },
          shareCount: 1,
        },
      },
      { $sort: { allocatedAmount: -1, name: 1 } },
    ],
    byCategory: [
      matchRoom(),
      {
        $group: {
          _id: '$category',
          totalAmount: { $sum: '$amount' },
          expenseCount: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          category: '$_id',
          totalAmount: { $round: ['$totalAmount', 2] },
          expenseCount: 1,
        },
      },
      { $sort: { totalAmount: -1, category: 1 } },
    ],
    byMonth: [
      matchRoom(),
      {
        $group: {
          _id: { year: { $year: '$date' }, month: { $month: '$date' } },
          totalAmount: { $sum: '$amount' },
          expenseCount: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          year: '$_id.year',
          month: '$_id.month',
          period: {
            $concat: [
              { $toString: '$_id.year' },
              '-',
              {
                $cond: [
                  { $lt: ['$_id.month', 10] },
                  { $concat: ['0', { $toString: '$_id.month' }] },
                  { $toString: '$_id.month' },
                ],
              },
            ],
          },
          totalAmount: { $round: ['$totalAmount', 2] },
          expenseCount: 1,
        },
      },
      { $sort: { year: 1, month: 1 } },
    ],
    byPaymentStatus: [
      matchRoom(),
      { $unwind: '$shares' },
      {
        $group: {
          _id: '$shares.paid',
          totalAmount: { $sum: '$shares.amount' },
          shareCount: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          status: { $cond: ['$_id', 'Paid', 'Unpaid'] },
          totalAmount: { $round: ['$totalAmount', 2] },
          shareCount: 1,
        },
      },
      { $sort: { status: 1 } },
    ],
  };
}

async function getRoomSummary(roomId) {
  const pipelines = buildSummaryPipelines(roomId);
  const [
    totals,
    byPayer,
    byMember,
    byCategory,
    byMonth,
    byPaymentStatus,
  ] = await Promise.all([
    Expense.aggregate(pipelines.totals),
    Expense.aggregate(pipelines.byPayer),
    Expense.aggregate(pipelines.byMember),
    Expense.aggregate(pipelines.byCategory),
    Expense.aggregate(pipelines.byMonth),
    Expense.aggregate(pipelines.byPaymentStatus),
  ]);

  return {
    totals: totals[0] ?? { expenseCount: 0, totalAmount: 0, averageAmount: 0 },
    byPayer,
    byMember,
    byCategory,
    byMonth,
    byPaymentStatus,
  };
}

module.exports = { buildSummaryPipelines, getRoomSummary };
```

### File 29: server/tests/api.test.js

```js
const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const jwt = require('jsonwebtoken');
const { startServer } = require('../server');
const Expense = require('../models/Expense');
const Room = require('../models/Room');
const User = require('../models/User');

let server;
let baseUrl;
let token;
let room;
let users;
let outsiderToken;
let mongoServer;

before(async () => {
  process.env.JWT_SECRET = 'test-only-secret-that-is-at-least-32-characters';
  mongoServer = await MongoMemoryServer.create({ instance: { launchTimeout: 60000 } });
  process.env.MONGO_URI = mongoServer.getUri();
  process.env.PORT = '0';
  server = await startServer();
  await Room.createIndexes();
  users = await User.create([
    { name: 'Avery Roommate', email: 'avery@example.test', password: 'safe-test-password-1' },
    { name: 'Blair Roommate', email: 'blair@example.test', password: 'safe-test-password-2' },
    { name: 'Casey Roommate', email: 'casey@example.test', password: 'safe-test-password-3' },
    { name: 'Drew Roommate', email: 'drew@example.test', password: 'safe-test-password-4' },
    { name: 'Outside User', email: 'outside@example.test', password: 'safe-test-password-5' },
  ]);
  room = await Room.create({
    roomName: 'Integration Test Room',
    createdBy: users[0]._id,
    members: users.slice(0, 4).map((user) => user._id),
  });
  await Expense.insertMany([
    {
      title: 'January rent',
      amount: 1200,
      category: 'Rent',
      paidBy: users[0]._id,
      room: room._id,
      date: new Date('2026-01-15T12:00:00.000Z'),
      shares: users.slice(0, 4).map((user, index) => ({
        member: user._id,
        amount: 300,
        paid: index === 0 || index === 2,
      })),
    },
    {
      title: 'February groceries',
      amount: 100,
      category: 'Groceries',
      paidBy: users[1]._id,
      room: room._id,
      date: new Date('2026-02-05T12:00:00.000Z'),
      shares: users.slice(0, 4).map((user, index) => ({
        member: user._id,
        amount: 25,
        paid: index < 2,
      })),
    },
    {
      title: 'February electricity',
      amount: 200,
      category: 'Electricity',
      paidBy: users[2]._id,
      room: room._id,
      date: new Date('2026-02-10T12:00:00.000Z'),
      shares: users.slice(0, 4).map((user, index) => ({
        member: user._id,
        amount: 50,
        paid: index === 0 || index === 2,
      })),
    },
    {
      title: 'March Wi-Fi',
      amount: 80,
      category: 'Wi-Fi',
      paidBy: users[3]._id,
      room: room._id,
      date: new Date('2026-03-01T12:00:00.000Z'),
      shares: users.slice(0, 4).map((user) => ({
        member: user._id,
        amount: 20,
        paid: true,
      })),
    },
  ]);
  token = jwt.sign({ userId: users[0]._id.toString() }, process.env.JWT_SECRET);
  outsiderToken = jwt.sign({ userId: users[4]._id.toString() }, process.env.JWT_SECRET);
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});

test('health endpoint responds', async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok', database: 'connected' });
});

test('private analytics endpoints require a JWT', async () => {
  const response = await fetch(`${baseUrl}/api/analytics/rooms/${room._id}/summary`);
  assert.equal(response.status, 401);
  assert.match((await response.json()).message, /token is required/i);
});

test('protected room listing rejects requests without a JWT', async () => {
  const response = await fetch(`${baseUrl}/api/rooms`);
  assert.equal(response.status, 401);
});

test('rejects malformed room IDs before querying MongoDB', async () => {
  const response = await fetch(`${baseUrl}/api/analytics/rooms/not-an-object-id/summary`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).message, /invalid room id/i);
});

test('validates query parameters before attempting a database request', async () => {
  const response = await fetch(`${baseUrl}/api/analytics/rooms/${room._id}/expenses?page=0`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).message, /Page must be between/);
});

test('aggregation endpoint returns actual room, payer, member, category, monthly, and payment totals', async () => {
  const response = await fetch(`${baseUrl}/api/analytics/rooms/${room._id}/summary`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(response.status, 200);
  const { summary } = await response.json();

  assert.deepEqual(summary.totals, {
    expenseCount: 4,
    totalAmount: 1580,
    averageAmount: 395,
  });
  assert.equal(summary.byPayer.find((item) => item.name === 'Avery Roommate').paidAmount, 1200);
  assert.equal(summary.byMember.length, 4);
  assert.ok(summary.byMember.every((item) => item.allocatedAmount === 395));
  assert.equal(summary.byCategory.find((item) => item.category === 'Groceries').totalAmount, 100);
  assert.deepEqual(summary.byMonth.map((item) => item.period), ['2026-01', '2026-02', '2026-03']);
  assert.equal(summary.byPaymentStatus.find((item) => item.status === 'Paid').totalAmount, 830);
  assert.equal(summary.byPaymentStatus.find((item) => item.status === 'Unpaid').totalAmount, 750);
});

test('filters, sorts, and paginates expenses in MongoDB', async () => {
  const query = new URLSearchParams({
    startDate: '2026-02-01',
    endDate: '2026-02-28',
    paid: 'false',
    sortBy: 'amount',
    sortOrder: 'asc',
    page: '1',
    pageSize: '1',
  });
  const firstResponse = await fetch(
    `${baseUrl}/api/analytics/rooms/${room._id}/expenses?${query}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  assert.equal(firstResponse.status, 200);
  const firstPage = await firstResponse.json();
  assert.equal(firstPage.pagination.total, 2);
  assert.equal(firstPage.pagination.pageCount, 2);
  assert.equal(firstPage.expenses[0].title, 'February groceries');

  query.set('page', '2');
  const secondResponse = await fetch(
    `${baseUrl}/api/analytics/rooms/${room._id}/expenses?${query}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  const secondPage = await secondResponse.json();
  assert.equal(secondPage.expenses[0].title, 'February electricity');
});

test('room analytics do not disclose data to non-members', async () => {
  const response = await fetch(`${baseUrl}/api/analytics/rooms/${room._id}/summary`, {
    headers: { Authorization: `Bearer ${outsiderToken}` },
  });
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { message: 'Room not found.' });
});

test('index endpoint reports the indexes present in the isolated MongoDB database', async () => {
  const response = await fetch(`${baseUrl}/api/analytics/rooms/${room._id}/indexes`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(response.status, 200);
  const { indexes } = await response.json();
  const names = indexes.map((index) => index.name);

  assert.ok(names.includes('room_date'));
  assert.ok(names.includes('room_category_date'));
  assert.ok(names.includes('room_paid_date'));
  assert.ok(names.includes('room_amount'));
});

test('explain endpoint returns execution statistics for an authorized query', async () => {
  const response = await fetch(`${baseUrl}/api/analytics/rooms/${room._id}/expenses/explain`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(response.status, 200);
  const result = await response.json();

  assert.ok(result.winningPlan?.stage);
  assert.equal(typeof result.executionStats.totalDocsExamined, 'number');
  assert.equal(typeof result.executionStats.nReturned, 'number');
});

test('registration and login return a token without exposing the password hash', async () => {
  const registration = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'New Test User',
      email: 'new-user@example.test',
      password: 'another-safe-test-password',
    }),
  });
  assert.equal(registration.status, 201);
  const registered = await registration.json();
  assert.ok(registered.token);
  assert.equal(Object.hasOwn(registered.user, 'password'), false);

  const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'avery@example.test', password: 'safe-test-password-1' }),
  });
  assert.equal(loginResponse.status, 200);
  assert.ok((await loginResponse.json()).token);
});

test('returns a JSON error for malformed request bodies', async () => {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{invalid',
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).message, /valid JSON/i);
});
```

### File 30: server/tests/expenseAnalytics.test.js

```js
const assert = require('node:assert/strict');
const { test } = require('node:test');
const Expense = require('../models/Expense');
const { buildSummaryPipelines } = require('../services/expenseAnalytics');

const roomId = '507f1f77bcf86cd799439011';

test('builds room-scoped aggregation pipelines for the report panels', () => {
  const pipelines = buildSummaryPipelines(roomId);
  const names = ['totals', 'byPayer', 'byMember', 'byCategory', 'byMonth', 'byPaymentStatus'];

  assert.deepEqual(Object.keys(pipelines), names);
  for (const pipeline of Object.values(pipelines)) {
    assert.equal(pipeline[0].$match.room.toString(), roomId);
  }
  assert.ok(pipelines.byPayer.some((stage) => stage.$lookup?.from === 'users'));
  assert.ok(pipelines.byMember.some((stage) => stage.$unwind === '$shares'));
  assert.ok(pipelines.byMember.some((stage) => stage.$lookup?.from === 'users'));
  assert.ok(pipelines.byCategory.some((stage) => stage.$group?._id === '$category'));
  assert.ok(pipelines.byMonth.some((stage) => stage.$group?._id?.year?.$year === '$date'));
  assert.ok(pipelines.byPaymentStatus.some((stage) => stage.$group?._id === '$shares.paid'));
});

test('declares compound indexes for room/date, category, payment status, and amount queries', () => {
  const indexes = Expense.schema.indexes().map(([, options]) => options.name);

  assert.ok(indexes.includes('room_date'));
  assert.ok(indexes.includes('room_category_date'));
  assert.ok(indexes.includes('room_paid_date'));
  assert.ok(indexes.includes('room_amount'));
});
```

### File 31: server/tests/expenseQuery.test.js

```js
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { parseExpenseQuery } = require('../utils/expenseQuery');

const roomId = '507f1f77bcf86cd799439011';

test('builds a whitelisted room, category, date, paid-share, sort, and page filter', () => {
  const options = parseExpenseQuery({
    category: 'Groceries',
    startDate: '2026-04-01',
    endDate: '2026-04-30',
    paid: 'false',
    sortBy: 'amount',
    sortOrder: 'asc',
    page: '2',
    pageSize: '25',
  }, roomId);

  assert.deepEqual(options.filter, {
    room: roomId,
    category: 'Groceries',
    date: {
      $gte: new Date('2026-04-01T00:00:00.000Z'),
      $lte: new Date('2026-04-30T23:59:59.999Z'),
    },
    shares: { $elemMatch: { paid: false } },
  });
  assert.deepEqual(options.sort, { amount: 1, _id: -1 });
  assert.equal(options.page, 2);
  assert.equal(options.pageSize, 25);
  assert.equal(options.skip, 25);
});

test('uses bounded defaults for an unfiltered query', () => {
  const options = parseExpenseQuery({}, roomId);

  assert.deepEqual(options.filter, { room: roomId });
  assert.deepEqual(options.sort, { date: -1, _id: -1 });
  assert.equal(options.page, 1);
  assert.equal(options.pageSize, 10);
  assert.equal(options.skip, 0);
});

test('rejects unsupported categories and injected filter values', () => {
  assert.throws(() => parseExpenseQuery({ category: 'Utilities' }, roomId), /Category is not supported/);
  assert.throws(() => parseExpenseQuery({ category: { $ne: 'Rent' } }, roomId), /Category is not supported/);
});

test('rejects invalid, reversed, and impossible calendar dates', () => {
  assert.throws(() => parseExpenseQuery({ startDate: 'not-a-date' }, roomId), /Start date must be a valid date/);
  assert.throws(() => parseExpenseQuery({ startDate: '2026-02-30' }, roomId), /Start date must be a valid date/);
  assert.throws(() => parseExpenseQuery({ startDate: '2026-05-02', endDate: '2026-05-01' }, roomId), /on or before/);
});

test('rejects invalid paid filters, sort fields, and sort directions', () => {
  assert.throws(() => parseExpenseQuery({ paid: 'yes' }, roomId), /Paid filter must be true or false/);
  assert.throws(() => parseExpenseQuery({ sortBy: 'title' }, roomId), /Sort field must be date or amount/);
  assert.throws(() => parseExpenseQuery({ sortOrder: 'random' }, roomId), /Sort order must be asc or desc/);
});

test('bounds pagination and rejects non-integer values', () => {
  assert.throws(() => parseExpenseQuery({ page: '0' }, roomId), /Page must be between/);
  assert.throws(() => parseExpenseQuery({ page: '1.5' }, roomId), /Page must be a whole number/);
  assert.throws(() => parseExpenseQuery({ pageSize: '101' }, roomId), /Page size must be between/);
  assert.throws(() => parseExpenseQuery({ page: '10001', pageSize: '100' }, roomId), /too far/);
});
```

### File 32: server/utils/AppError.js

```js
class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

module.exports = AppError;
```

### File 33: server/utils/asyncHandler.js

```js
function asyncHandler(handler) {
  return function handleAsync(req, res, next) {
    return Promise.resolve(handler(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
```

### File 34: server/utils/expenseQuery.js

```js
const EXPENSE_CATEGORIES = ['Rent', 'Groceries', 'Electricity', 'Wi-Fi', 'Maintenance', 'Other'];
const SORT_FIELDS = ['date', 'amount'];

function parseInteger(value, label, fallback, maximum) {
  if (value === undefined || value === '') return fallback;
  if (typeof value !== 'string' || !/^\d+$/.test(value)) {
    throw new Error(`${label} must be a whole number.`);
  }

  const number = Number(value);
  if (!Number.isSafeInteger(number) || number < 1 || number > maximum) {
    throw new Error(`${label} must be between 1 and ${maximum}.`);
  }
  return number;
}

function parseDate(value, label, includeWholeDay = false) {
  if (value === undefined || value === '') return undefined;
  if (typeof value !== 'string') throw new Error(`${label} must be a valid date.`);

  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = new Date(dateOnly ? `${value}T00:00:00.000Z` : value);
  if (!Number.isFinite(date.getTime())) throw new Error(`${label} must be a valid date.`);
  if (dateOnly && date.toISOString().slice(0, 10) !== value) {
    throw new Error(`${label} must be a valid date.`);
  }
  if (dateOnly && includeWholeDay) date.setUTCHours(23, 59, 59, 999);
  return date;
}

function parseExpenseQuery(query, roomId) {
  const filter = { room: roomId };

  if (query.category !== undefined && query.category !== '') {
    if (typeof query.category !== 'string' || !EXPENSE_CATEGORIES.includes(query.category)) {
      throw new Error('Category is not supported.');
    }
    filter.category = query.category;
  }

  const startDate = parseDate(query.startDate, 'Start date');
  const endDate = parseDate(query.endDate, 'End date', true);
  if (startDate && endDate && startDate > endDate) {
    throw new Error('Start date must be on or before end date.');
  }
  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = startDate;
    if (endDate) filter.date.$lte = endDate;
  }

  if (query.paid !== undefined && query.paid !== '') {
    if (query.paid !== 'true' && query.paid !== 'false') {
      throw new Error('Paid filter must be true or false.');
    }
    filter.shares = { $elemMatch: { paid: query.paid === 'true' } };
  }

  const sortBy = query.sortBy === undefined || query.sortBy === '' ? 'date' : query.sortBy;
  if (typeof sortBy !== 'string' || !SORT_FIELDS.includes(sortBy)) {
    throw new Error('Sort field must be date or amount.');
  }
  const sortOrder = query.sortOrder === undefined || query.sortOrder === '' ? 'desc' : query.sortOrder;
  if (sortOrder !== 'asc' && sortOrder !== 'desc') {
    throw new Error('Sort order must be asc or desc.');
  }

  const page = parseInteger(query.page, 'Page', 1, 10001);
  const pageSize = parseInteger(query.pageSize, 'Page size', 10, 100);
  const skip = (page - 1) * pageSize;
  if (skip > 100000) throw new Error('Requested page is too far into the result set.');

  return {
    filter,
    sort: { [sortBy]: sortOrder === 'asc' ? 1 : -1, _id: -1 },
    page,
    pageSize,
    skip,
  };
}

module.exports = { EXPENSE_CATEGORIES, parseExpenseQuery };
```
## Output
The 20 automated server tests passed against a temporary MongoDB instance. They verified the aggregation response for a four-roommate test room (four expenses totaling INR 1,580, average INR 395; payer, member-share, category, monthly, and paid/unpaid totals), server-side category/date/payment filtering, amount sorting and pagination, room-membership denial, index discovery, actual explain statistics, authentication, and invalid-input handling. The React production build also completed successfully. These test records were isolated in the temporary test database; the application itself reads the database configured in `server/.env`.

The following screenshot shows the actual EXP 9 analytics interface running locally.

![MongoDB analytics login interface](Output/01-analytics-login-interface.png)

Signed-in aggregation, filtering, pagination, and query-plan screenshots require an available MongoDB URI and account data.

## Result
A complete EXP 9 SmartRoom analytics extension was implemented. It uses MongoDB aggregation pipelines and compound indexes for room expense totals, payer/member summaries, category and monthly reports, paid/unpaid shares, safe server-side filtering, sorting, pagination, room-scoped authorization, and measured query-plan diagnostics. The tested frontend build and API integration suite completed successfully.

## Date of Submission
23/12/2026