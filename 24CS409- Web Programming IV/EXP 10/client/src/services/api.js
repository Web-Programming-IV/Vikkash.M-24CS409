import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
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
        ? 'The server took too long to respond. Please try again.'
        : error.request
          ? 'Could not reach SmartRoom. Check that the backend is running.'
          : 'Unable to complete the request.')
    return Promise.reject(Object.assign(new Error(message), {
      status: error.response?.status,
      cause: error,
    }))
  },
)

export async function registerUser(values) {
  const { data } = await api.post('/auth/register', values)
  return data
}

export async function loginUser(values) {
  const { data } = await api.post('/auth/login', values)
  return data
}

export async function getProfile() {
  const { data } = await api.get('/auth/profile')
  return data.user
}

export async function getRooms() {
  const { data } = await api.get('/rooms')
  return data.rooms
}

export async function getRoom(roomId) {
  const { data } = await api.get(`/rooms/${roomId}`)
  return data.room
}

export async function getRoomActivities(roomId) {
  const { data } = await api.get(`/rooms/${roomId}/activities`)
  return data.activities
}

export async function createRoom(values) {
  const { data } = await api.post('/rooms', values)
  return data.room
}

export async function addRoomMembers(roomId, members) {
  const { data } = await api.post(`/rooms/${roomId}/members`, { members })
  return data.room
}

export async function getRoomExpenses(roomId) {
  const { data } = await api.get(`/expenses/room/${roomId}`)
  return data.expenses
}

export async function getRoomBalances(roomId) {
  const { data } = await api.get(`/expenses/room/${roomId}/balances`)
  return data
}

export async function createExpense(values) {
  const { data } = await api.post('/expenses', values)
  return data.expense
}

export async function updateExpense(expenseId, values) {
  const { data } = await api.put(`/expenses/${expenseId}`, values)
  return data.expense
}

export async function deleteExpense(expenseId) {
  const { data } = await api.delete(`/expenses/${expenseId}`)
  return data
}

export async function markExpensePaid(expenseId) {
  const { data } = await api.patch(`/expenses/${expenseId}/payment`, { paid: true })
  return data.expense
}

export async function getRoomSummary(roomId) {
  const { data } = await api.get(`/analytics/rooms/${roomId}/summary`)
  return data.summary
}

export async function getAnalyticsExpenses(roomId, filters = {}) {
  const { data } = await api.get(`/analytics/rooms/${roomId}/expenses`, { params: filters })
  return data
}

export async function getExpenseIndexes(roomId) {
  const { data } = await api.get(`/analytics/rooms/${roomId}/indexes`)
  return data.indexes
}

export default api
