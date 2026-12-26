import { createContext, useEffect, useMemo, useState } from 'react'
import { createRoomSocket } from '../services/socket.js'

export const SocketContext = createContext(null)

export function SocketProvider({ token, children }) {
  const [socket, setSocket] = useState(null)

  useEffect(() => {
    if (!token) {
      setSocket(null)
      return undefined
    }

    const connection = createRoomSocket(token)
    setSocket(connection)
    connection.connect()

    return () => {
      connection.removeAllListeners()
      connection.disconnect()
    }
  }, [token])

  const value = useMemo(() => ({ socket }), [socket])
  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
}
