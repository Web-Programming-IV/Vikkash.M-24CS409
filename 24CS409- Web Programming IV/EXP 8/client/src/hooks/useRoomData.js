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

