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

