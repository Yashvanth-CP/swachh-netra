import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../api/notifications'
import { useAuth } from './AuthContext'

const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(false)

  const refreshNotifications = useCallback(async () => {
    if (!user) {
      setItems([])
      setUnreadCount(0)
      return
    }
    setLoading(true)
    try {
      const data = await getNotifications(20)
      setItems(data.items || [])
      setUnreadCount(data.unread_count || 0)
    } catch {
      // Ignore silent polling errors
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    refreshNotifications()
    if (!user) return undefined
    const timer = setInterval(refreshNotifications, 60000)
    return () => clearInterval(timer)
  }, [user, refreshNotifications])

  const markRead = async (id) => {
    await markNotificationRead(id)
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    )
    setUnreadCount((prev) => Math.max(0, prev - 1))
  }

  const markAllRead = async () => {
    await markAllNotificationsRead()
    setItems((prev) => prev.map((item) => ({ ...item, read: true })))
    setUnreadCount(0)
  }

  return (
    <NotificationContext.Provider
      value={{
        items,
        unreadCount,
        loading,
        refreshNotifications,
        markRead,
        markAllRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  const ctx = useContext(NotificationContext)
  if (!ctx) {
    throw new Error('useNotifications must be used inside NotificationProvider')
  }
  return ctx
}
