import { useCallback, useEffect, useState } from 'react'
import ActivityFeed from './components/ActivityFeed.jsx'
import AnalyticsPanel from './components/AnalyticsPanel.jsx'
import AuthScreen from './components/AuthScreen.jsx'
import CreateRoomModal from './components/CreateRoomModal.jsx'
import ExpenseForm from './components/ExpenseForm.jsx'
import ExpenseTable from './components/ExpenseTable.jsx'
import Notification from './components/Notification.jsx'
import RoomMembers from './components/RoomMembers.jsx'
import Sidebar from './components/Sidebar.jsx'
import { SocketProvider } from './context/SocketContext.jsx'
import { useSocket, useSocketContext } from './hooks/useSocket.js'
import {
  addRoomMembers,
  createExpense,
  createRoom,
  deleteExpense,
  getProfile,
  getRoom,
  getRoomActivities,
  getRoomBalances,
  getRoomExpenses,
  getRooms,
  loginUser,
  markExpensePaid,
  registerUser,
  updateExpense,
} from './services/api.js'
import './App.css'

const categories = ['Rent', 'Groceries', 'Electricity', 'Wi-Fi', 'Maintenance', 'Other']
const palette = ['violet', 'blue', 'peach', 'green']

function getId(value) {
  return typeof value === 'string' ? value : value?.id ?? value?._id ?? ''
}

function normalizeRoom(room) {
  return {
    ...room,
    id: getId(room),
    createdById: getId(room.createdBy),
    members: (room.members ?? []).map((member, index) => ({
      id: getId(member),
      name: member.name,
      email: member.email,
      color: palette[index % palette.length],
    })),
  }
}

function normalizeExpense(expense) {
  return {
    ...expense,
    id: getId(expense),
    paidBy: getId(expense.paidBy),
    shares: (expense.shares ?? []).map((share) => ({
      member: getId(share.member),
      amount: share.amount,
      paid: Boolean(share.paid),
      paidAt: share.paidAt,
    })),
    date: expense.date,
  }
}

function toDateInput(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return getTodayDate()
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

function createEmptyExpense(memberId = '') {
  return {
    title: '',
    category: '',
    amount: '',
    paidBy: memberId,
    date: getTodayDate(),
    splitType: 'equal',
    shares: {},
  }
}

function App() {
  const [token, setToken] = useState(() => sessionStorage.getItem('smartroom_token'))
  return (
    <SocketProvider token={token}>
      <SmartRoomApp token={token} setToken={setToken} />
    </SocketProvider>
  )
}

function SmartRoomApp({ token, setToken }) {
  const socket = useSocketContext()
  const [user, setUser] = useState(null)
  const [rooms, setRooms] = useState([])
  const [selectedRoomId, setSelectedRoomId] = useState('')
  const [members, setMembers] = useState([])
  const [expenses, setExpenses] = useState([])
  const [activities, setActivities] = useState([])
  const [onlineUserIds, setOnlineUserIds] = useState([])
  const [memberBalances, setMemberBalances] = useState([])
  const [totalExpenses, setTotalExpenses] = useState(0)
  const [editingExpenseId, setEditingExpenseId] = useState(null)
  const [formValues, setFormValues] = useState(createEmptyExpense)
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false)
  const [roomModalMode, setRoomModalMode] = useState('create')
  const [notice, setNotice] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  const selectedRoom = rooms.find((room) => room.id === selectedRoomId) ?? null
  const selectedRoomName = selectedRoom?.roomName ?? ''
  const personalBalance = memberBalances.find((member) => member.id === user?.id)?.balance ?? 0

  useEffect(() => {
    if (!notice) return undefined
    const timeoutId = window.setTimeout(() => setNotice(null), 4200)
    return () => window.clearTimeout(timeoutId)
  }, [notice])

  useEffect(() => {
    if (!socket) return undefined
    const handleConnect = () => setNotice({ type: 'success', message: 'Live room updates connected.' })
    const handleDisconnect = () => setNotice({ type: 'error', message: 'Live updates disconnected. Reconnecting…' })
    socket.on('connect', handleConnect)
    socket.on('disconnect', handleDisconnect)
    return () => {
      socket.off('connect', handleConnect)
      socket.off('disconnect', handleDisconnect)
    }
  }, [socket])

  useSocket('room:online', (payload) => {
    if (payload.roomId === selectedRoomId) setOnlineUserIds(payload.userIds)
  })

  useSocket('user:presence', (payload) => {
    if (payload.roomId !== selectedRoomId) return
    setOnlineUserIds((current) => payload.online
      ? current.includes(payload.userId) ? current : [...current, payload.userId]
      : current.filter((id) => id !== payload.userId))
  })

  useSocket('activity:new', (activity) => {
    if (activity.roomId !== selectedRoomId) return
    setActivities((current) => [
      activity,
      ...current.filter((item) => item.id !== activity.id),
    ].slice(0, 40))
    if (activity.actor.id !== user?.id) {
      setNotice({ type: 'success', message: activity.message })
    }
  })

  useSocket('expense:created', handleRoomChangeEvent)
  useSocket('expense:updated', handleRoomChangeEvent)
  useSocket('expense:deleted', handleRoomChangeEvent)
  useSocket('payment:updated', handleRoomChangeEvent)
  useSocket('room:members-updated', handleRoomChangeEvent)
  useSocket('member:joined', handleRoomChangeEvent)

  useSocket('room:invitation', (payload) => {
    setReloadKey((value) => value + 1)
    setNotice({ type: 'success', message: `You’ve been added to ${payload.roomName}.` })
  })

  useSocket('connect_error', (error) => {
    setNotice({ type: 'error', message: error.message || 'Could not connect to live updates.' })
  })

  function handleRoomChangeEvent(payload) {
    if (payload.roomId === selectedRoomId) setReloadKey((value) => value + 1)
  }

  const handleUnauthorized = useCallback((error) => {
    if (error.status === 401) {
      sessionStorage.removeItem('smartroom_token')
      setToken(null)
      setUser(null)
      setRooms([])
      setSelectedRoomId('')
      setNotice({ type: 'error', message: 'Your session expired. Please sign in again.' })
    }
  }, [])

  useEffect(() => {
    let active = true
    if (!token) {
      setUser(null)
      setRooms([])
      setSelectedRoomId('')
      setMembers([])
      setExpenses([])
      setActivities([])
      setOnlineUserIds([])
      setMemberBalances([])
      setTotalExpenses(0)
      setIsLoading(false)
      return () => { active = false }
    }

    async function loadAccount() {
      setIsLoading(true)
      try {
        const [profile, accountRooms] = await Promise.all([getProfile(), getRooms()])
        if (!active) return
        const normalizedRooms = accountRooms.map(normalizeRoom)
        setUser(profile)
        setRooms(normalizedRooms)
        setSelectedRoomId((current) =>
          normalizedRooms.some((room) => room.id === current)
            ? current
            : normalizedRooms[0]?.id ?? '',
        )
      } catch (error) {
        if (!active) return
        handleUnauthorized(error)
        setNotice({ type: 'error', message: error.message })
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadAccount()
    return () => { active = false }
  }, [token, reloadKey, handleUnauthorized])

  useEffect(() => {
    let active = true
    if (!token || !selectedRoomId) {
      setMembers([])
      setExpenses([])
      setActivities([])
      setOnlineUserIds([])
      setMemberBalances([])
      setTotalExpenses(0)
      return () => { active = false }
    }

    async function loadRoomData() {
      setIsLoading(true)
      try {
        const [roomResult, roomExpenses, balanceResult, roomActivities] = await Promise.all([
          getRoom(selectedRoomId),
          getRoomExpenses(selectedRoomId),
          getRoomBalances(selectedRoomId),
          getRoomActivities(selectedRoomId),
        ])
        if (!active) return

        const room = normalizeRoom(roomResult)
        setRooms((current) => current.map((item) => item.id === room.id ? room : item))
        const roomMembers = room.members.map((member) => ({
          ...member,
          role: member.id === room.createdById ? 'Room organizer' : 'Roommate',
        }))
        const balanceMap = new Map(balanceResult.balances.map((balance) => [
          balance.memberId,
          balance.balance,
        ]))
        setMembers(roomMembers)
        setExpenses(roomExpenses.map(normalizeExpense))
        setActivities(roomActivities)
        setMemberBalances(roomMembers.map((member) => ({
          ...member,
          balance: balanceMap.get(member.id) ?? 0,
        })))
        setTotalExpenses(balanceResult.total)
        setFormValues((current) => ({
          ...current,
          paidBy: roomMembers.some((member) => member.id === current.paidBy)
            ? current.paidBy
            : roomMembers[0]?.id ?? '',
        }))
        setRooms((current) => current.some((item) => item.id === room.id)
          ? current.map((item) => item.id === room.id ? room : item)
          : [...current, room])
      } catch (error) {
        if (!active) return
        handleUnauthorized(error)
        setNotice({ type: 'error', message: error.message })
      } finally {
        if (active) setIsLoading(false)
      }
    }

    loadRoomData()
    return () => { active = false }
  }, [token, selectedRoomId, reloadKey, handleUnauthorized])

  useEffect(() => {
    if (!socket || !selectedRoomId) return undefined
    const roomId = selectedRoomId
    setOnlineUserIds([])

    function joinSelectedRoom() {
      socket.emit('room:join', { roomId }, (response) => {
        if (!response?.ok) {
          setNotice({ type: 'error', message: response?.message ?? 'Could not join this room for live updates.' })
        }
      })
    }

    socket.on('connect', joinSelectedRoom)
    if (socket.connected) joinSelectedRoom()

    return () => {
      socket.off('connect', joinSelectedRoom)
      if (socket.connected) socket.emit('room:leave', { roomId })
    }
  }, [socket, selectedRoomId])

  async function handleAuthenticate(account) {
    let result
    if (account.mode === 'signup') {
      result = await registerUser({
        name: account.name,
        email: account.email,
        password: account.password,
      })
      sessionStorage.setItem('smartroom_token', result.token)
      try {
        await createRoom({ roomName: account.roomName, members: [] })
      } catch (error) {
        sessionStorage.removeItem('smartroom_token')
        throw error
      }
    } else {
      result = await loginUser({ email: account.email, password: account.password })
      sessionStorage.setItem('smartroom_token', result.token)
    }

    setUser(result.user)
    setToken(result.token)
    setNotice({ type: 'success', message: `Welcome to SmartRoom, ${result.user.name.split(' ')[0]}!` })
  }

  function resetExpenseForm(memberId = members[0]?.id ?? '') {
    setEditingExpenseId(null)
    setFormValues(createEmptyExpense(memberId))
  }

  async function handleSaveExpense(details) {
    const payload = {
      title: details.title.trim(),
      amount: Number(details.amount),
      category: details.category,
      paidBy: details.paidBy,
      roomId: selectedRoomId,
      splitType: details.splitType,
      shares: details.shares,
      date: details.date,
    }
    try {
      if (editingExpenseId) {
        await updateExpense(editingExpenseId, payload)
        setNotice({ type: 'success', message: 'Expense updated; room balances recalculated.' })
      } else {
        await createExpense(payload)
        setNotice({ type: 'success', message: 'Expense added; room balances recalculated.' })
      }
      resetExpenseForm()
      setReloadKey((value) => value + 1)
    } catch (error) {
      handleUnauthorized(error)
      throw error
    }
  }

  function handleEditExpense(expense) {
    setEditingExpenseId(expense.id)
    setFormValues({
      title: expense.title,
      category: expense.category,
      amount: String(expense.amount),
      paidBy: expense.paidBy,
      date: toDateInput(expense.date),
      splitType: expense.splitType ?? 'equal',
      shares: Object.fromEntries(expense.shares.map((share) => [
        share.member,
        String(share.amount),
      ])),
    })
    document.getElementById('expense-form')?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }

  async function handleDeleteExpense(expenseId) {
    try {
      await deleteExpense(expenseId)
      if (editingExpenseId === expenseId) resetExpenseForm()
      setNotice({ type: 'success', message: 'Expense deleted; room balances recalculated.' })
      setReloadKey((value) => value + 1)
    } catch (error) {
      handleUnauthorized(error)
      setNotice({ type: 'error', message: error.message })
    }
  }

  async function handleMarkPaid(expenseId) {
    try {
      await markExpensePaid(expenseId)
      setNotice({ type: 'success', message: 'Your share is marked as paid.' })
      setReloadKey((value) => value + 1)
    } catch (error) {
      handleUnauthorized(error)
      setNotice({ type: 'error', message: error.message })
    }
  }

  function handleFormChange(field, value) {
    setFormValues((current) => ({ ...current, [field]: value }))
  }

  function openRoomModal(mode) {
    setRoomModalMode(mode)
    setIsRoomModalOpen(true)
  }

  async function handleCreateRoom(room) {
    try {
      const created = await createRoom({
        roomName: room.roomName,
        members: room.members.map(({ email }) => ({ email })),
      })
      const normalized = normalizeRoom(created)
      setRooms((current) => [normalized, ...current.filter((item) => item.id !== normalized.id)])
      setSelectedRoomId(normalized.id)
      setIsRoomModalOpen(false)
      setNotice({ type: 'success', message: `${normalized.roomName} is ready.` })
    } catch (error) {
      handleUnauthorized(error)
      throw error
    }
  }

  async function handleAddMembers(data) {
    if (!selectedRoomId) return
    try {
      const updatedRoom = await addRoomMembers(
        selectedRoomId,
        data.members.map(({ email }) => ({ email })),
      )
      const normalized = normalizeRoom(updatedRoom)
      setRooms((current) => current.map((room) => room.id === normalized.id ? normalized : room))
      setIsRoomModalOpen(false)
      setNotice({ type: 'success', message: 'Roommates added to your room.' })
      setReloadKey((value) => value + 1)
    } catch (error) {
      handleUnauthorized(error)
      throw error
    }
  }

  function handleLogout() {
    sessionStorage.removeItem('smartroom_token')
    setToken(null)
    setNotice(null)
    setIsRoomModalOpen(false)
    setEditingExpenseId(null)
  }

  if (!token) return <AuthScreen onAuthenticate={handleAuthenticate} />

  const personalBalanceText = personalBalance >= 0 ? 'You are owed' : 'You owe the household'
  const monthLabel = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(new Date())

  return (
    <div className="app-shell">
      <Sidebar
        memberCount={members.length}
        onAddMembers={() => openRoomModal('members')}
        onCreateRoom={() => openRoomModal('create')}
        onLogout={handleLogout}
        onSelectRoom={setSelectedRoomId}
        roomId={selectedRoomId}
        roomName={selectedRoomName}
        rooms={rooms}
        userName={user?.name ?? ''}
      />

      <main className="workspace">
        <header className="workspace-header" id="overview">
          <div>
            <p className="eyebrow">YOUR HOME / {monthLabel.toUpperCase()}</p>
            <h1>Good morning, {user?.name?.split(' ')[0] ?? 'there'} <span aria-hidden="true">✦</span></h1>
            <p className="page-description">
              {selectedRoomName
                ? `Here’s what’s happening with ${selectedRoomName}.`
                : 'Create your first room to start sharing expenses.'}
            </p>
          </div>
          {selectedRoomId && (
            <button className="invite-button" type="button" onClick={() => openRoomModal('members')}>
              <span aria-hidden="true">＋</span> Add roommates
            </button>
          )}
        </header>

        {isLoading && !selectedRoomId ? (
          <div className="loading-state" role="status">Loading your SmartRoom account…</div>
        ) : !selectedRoomId ? (
          <section className="no-room-state">
            <span className="form-heading-icon" aria-hidden="true">⌂</span>
            <h2>No rooms yet</h2>
            <p>Create a room to invite your roommates and start tracking shared costs.</p>
            <button className="primary-button" type="button" onClick={() => openRoomModal('create')}>
              Create your first room <span aria-hidden="true">→</span>
            </button>
          </section>
        ) : (
          <>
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
                  <span className="summary-caption">{personalBalanceText}</span>
                </span>
              </article>
              <article className="summary-card summary-card-members">
                <span className="summary-icon icon-peach" aria-hidden="true">♧</span>
                <span className="summary-copy">
                  <span className="summary-label">Roommates</span>
                  <strong>{members.length} {members.length === 1 ? 'member' : 'members'}</strong>
                  <span className="summary-caption">Sharing this space</span>
                </span>
                <div className="mini-avatars" aria-hidden="true">
                  {members.slice(0, 5).map((member) => (
                    <span className={`avatar avatar-${member.color}`} key={member.id}>{getInitials(member.name)}</span>
                  ))}
                </div>
              </article>
            </section>

            <section className="members-section" aria-labelledby="members-title">
              <div className="section-heading">
                <div>
                  <h2 id="members-title">Your roommates</h2>
                  <p>Everyone&apos;s share, calculated from room expenses.</p>
                </div>
                <button className="subtle-button" type="button" onClick={() => openRoomModal('members')}>
                  Add roommates <span aria-hidden="true">＋</span>
                </button>
              </div>
              <RoomMembers members={memberBalances} onlineUserIds={onlineUserIds} />
            </section>

            <section className="expenses-section" id="expense-history">
              <div className="section-heading">
                <div>
                  <h2>Expenses</h2>
                  <p>Track what the household spends together.</p>
                </div>
                <span className="period-pill"><span aria-hidden="true">◷</span> {monthLabel}</span>
              </div>
              <div className="expense-layout">
                <ExpenseForm
                  categories={categories}
                  editingExpenseId={editingExpenseId}
                  formValues={formValues}
                  members={members}
                  onCancel={() => resetExpenseForm()}
                  onChange={handleFormChange}
                  onSave={handleSaveExpense}
                />
                <ExpenseTable
                  categories={categories}
                  expenses={expenses}
                  members={members}
                  onDelete={handleDeleteExpense}
                  onEdit={handleEditExpense}
                  onMarkPaid={handleMarkPaid}
                  userId={user?.id}
                />
              </div>
            </section>
            <section className="activity-section" aria-label="Recent room activity">
              <ActivityFeed activities={activities} />
            </section>
            <AnalyticsPanel roomId={selectedRoomId} />
          </>
        )}

        <footer className="workspace-footer">
          Connected to your SmartRoom account. Your data is stored in MongoDB.
        </footer>
      </main>

      <Notification notification={notice} onDismiss={() => setNotice(null)} />

      {isRoomModalOpen && (
        <CreateRoomModal
          mode={roomModalMode}
          roomName={selectedRoomName}
          onClose={() => setIsRoomModalOpen(false)}
          onCreate={roomModalMode === 'members' ? handleAddMembers : handleCreateRoom}
        />
      )}
    </div>
  )
}

function getInitials(name) {
  return name.split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase()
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
  return new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

export default App
