import { useContext, useEffect, useRef } from 'react'
import { SocketContext } from '../context/SocketContext.jsx'

export function useSocketContext() {
  return useContext(SocketContext)?.socket ?? null
}

export function useSocket(eventName, handler) {
  const socket = useSocketContext()
  const handlerRef = useRef(handler)

  useEffect(() => {
    handlerRef.current = handler
  }, [handler])

  useEffect(() => {
    if (!socket) return undefined
    const listener = (...args) => handlerRef.current(...args)
    socket.on(eventName, listener)
    return () => socket.off(eventName, listener)
  }, [socket, eventName])
}
