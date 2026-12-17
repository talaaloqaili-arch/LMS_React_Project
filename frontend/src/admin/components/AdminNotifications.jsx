import { X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { AdminNotificationContext } from './adminNotificationContext.js'

export function AdminNotifications({ children }) {
  const [notification, setNotification] = useState(null)
  const nextId = useRef(0)
  const notify = useCallback((message, error = false) => {
    nextId.current += 1
    setNotification({ id: nextId.current, message, error })
  }, [])

  useEffect(() => {
    if (!notification || notification.error) return
    const timer = window.setTimeout(() => setNotification(null), 6000)
    return () => window.clearTimeout(timer)
  }, [notification])

  return (
    <AdminNotificationContext.Provider value={notify}>
      {children}
      <div className="admin-toast-viewport">
        <div role="status">
          {notification && !notification.error && <p key={notification.id} className="admin-toast">{notification.message}</p>}
        </div>
        <div role="alert">
          {notification?.error && <p key={notification.id} className="admin-toast admin-toast-error">{notification.message}</p>}
        </div>
        {notification?.error && (
          <button className="admin-icon-button" type="button" aria-label="Dismiss notification" onClick={() => setNotification(null)}>
            <X size={18} aria-hidden="true" />
          </button>
        )}
      </div>
    </AdminNotificationContext.Provider>
  )
}
