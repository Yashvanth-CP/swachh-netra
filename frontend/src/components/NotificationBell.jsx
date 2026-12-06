import { useEffect, useRef, useState } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'
import { formatDate } from '../utils/formatDate'

function NotificationBell() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const { items, unreadCount, markRead, markAllRead } = useNotifications()
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    const onOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onOutside)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onOutside)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  if (!user) return null

  const handleOpenItem = async (notif) => {
    if (!notif.read) {
      await markRead(notif.id)
    }
    setOpen(false)

    if (notif.complaint_id) {
      if (user.role === 'citizen') {
        navigate(`/citizen/complaints/${notif.complaint_id}`)
      } else if (user.role === 'admin') {
        navigate(`/admin/complaints?highlight=${notif.complaint_id}`)
      } else {
        navigate('/crew')
      }
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={t('notifications.title', 'Notifications')}
        aria-expanded={open}
        className="relative flex h-9 w-9 items-center justify-center rounded-md border border-[#E2E8F0] bg-white text-[#1E293B] transition duration-150 hover:bg-[#F8FAFC]"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B91C1C] px-1 text-[10px] font-bold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={t('notifications.title', 'Notifications')}
          className="absolute right-0 z-40 mt-2 w-80 overflow-hidden rounded-lg border border-[#E2E8F0] bg-white shadow-md sm:w-96"
        >
          <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5">
            <span className="text-xs font-semibold uppercase tracking-wide text-[#1E293B]">
              {t('notifications.title', 'Notifications')}
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#15803D] hover:text-[#166534]"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                {t('notifications.markAllRead', 'Mark all read')}
              </button>
            )}
          </div>

          <div className="max-h-80 divide-y divide-[#E2E8F0] overflow-y-auto">
            {items.length === 0 ? (
              <p className="px-4 py-6 text-center text-xs text-[#64748B]">
                {t('notifications.empty', 'You are all caught up.')}
              </p>
            ) : (
              items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleOpenItem(item)}
                  className={`block w-full px-4 py-3 text-left transition duration-150 hover:bg-[#F8FAFC] ${
                    item.read ? 'bg-white' : 'bg-[#F0FDF4]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-medium leading-relaxed text-[#1E293B]">
                      {item.message}
                    </p>
                    {!item.read && (
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#15803D]" />
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-[#64748B]">
                    {formatDate(item.created_at)}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default NotificationBell
