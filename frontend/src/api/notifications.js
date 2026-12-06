import client from './client'
import { USE_MOCK } from './config'
import { mockDb } from './mock/mockDb'
import { runMock } from './mockRunner'

export async function getNotifications(limit = 20) {
  if (USE_MOCK) {
    return runMock(() => mockDb.getNotifications(limit), { suppressToast: true })
  }
  const { data } = await client.get('/notifications', {
    params: { limit },
    suppressErrorToast: true,
  })
  return data
}

export async function markNotificationRead(id) {
  if (USE_MOCK) {
    return runMock(() => mockDb.markNotificationRead(id))
  }
  const { data } = await client.patch(`/notifications/${id}/read`)
  return data
}

export async function markAllNotificationsRead() {
  if (USE_MOCK) {
    return runMock(() => mockDb.markAllNotificationsRead())
  }
  const { data } = await client.post('/notifications/read-all')
  return data
}
