import client from './client'
import { USE_MOCK, clearStoredToken, setStoredToken } from './config'
import { mockDb } from './mock/mockDb'
import { runMock } from './mockRunner'

export async function registerUser(payload) {
  if (USE_MOCK) {
    return runMock(() => mockDb.register(payload))
  }
  const { data } = await client.post('/auth/register', payload)
  return data
}

export async function loginUser({ email, password }) {
  if (USE_MOCK) {
    return runMock(() => mockDb.login(email, password))
  }
  const body = new URLSearchParams()
  body.append('username', email)
  body.append('password', password)

  const { data } = await client.post('/auth/login', body, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  })
  if (data?.access_token) {
    setStoredToken(data.access_token)
  }
  return data
}

export async function getMe({ suppressToast = false } = {}) {
  if (USE_MOCK) {
    return runMock(() => mockDb.getMe(), { suppressToast })
  }
  const { data } = await client.get('/auth/me', {
    suppressErrorToast: suppressToast,
  })
  return data
}

export async function updateMe(payload) {
  if (USE_MOCK) {
    return runMock(() => mockDb.updateMe(payload))
  }
  const { data } = await client.patch('/auth/me', payload)
  return data
}

export async function changePassword(payload) {
  if (USE_MOCK) {
    return runMock(() => mockDb.changePassword(payload))
  }
  const { data } = await client.post('/auth/change-password', payload)
  return data
}

export function logoutUser() {
  clearStoredToken()
}
