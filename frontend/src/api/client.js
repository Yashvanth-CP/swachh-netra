import axios from 'axios'
import toast from 'react-hot-toast'
import { API_URL, clearStoredToken, getStoredToken } from './config'

let unauthorizedHandler = null

export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn
}

const PUBLIC_PATHS = ['/auth/register', '/auth/login']

function isPublicEndpoint(url = '') {
  return (
    PUBLIC_PATHS.some((path) => url.startsWith(path)) ||
    url.startsWith('/public/')
  )
}

export function handleApiError(error, { suppressToast = false } = {}) {
  const status = error?.response?.status
  const detail = error?.response?.data?.detail

  if (status === 401) {
    clearStoredToken()
    if (unauthorizedHandler) {
      unauthorizedHandler()
    } else if (window.location.pathname !== '/login') {
      window.location.assign('/login')
    }
    if (!suppressToast) {
      toast.error(detail || 'Session expired. Please log in again.')
    }
    return
  }

  if (status === 403) {
    if (!suppressToast) {
      toast.error('You are not allowed to do this')
    }
    return
  }

  if (!suppressToast) {
    toast.error(detail || error?.message || 'Something went wrong. Please try again.')
  }
}

export function createApiError(status, detail) {
  const err = new Error(detail)
  err.response = {
    status,
    data: { detail },
  }
  return err
}

const client = axios.create({
  baseURL: API_URL,
})

client.interceptors.request.use((config) => {
  const url = config.url || ''
  if (!isPublicEndpoint(url)) {
    const token = getStoredToken()
    if (token) {
      config.headers = config.headers || {}
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

client.interceptors.response.use(
  (response) => response,
  (error) => {
    handleApiError(error, {
      suppressToast: Boolean(error?.config?.suppressErrorToast),
    })
    return Promise.reject(error)
  }
)

export default client
