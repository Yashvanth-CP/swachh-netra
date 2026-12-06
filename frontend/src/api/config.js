export const API_URL = import.meta.env?.VITE_API_URL || 'http://localhost:8000'
export const USE_MOCK =
  String(import.meta.env?.VITE_USE_MOCK ?? 'true').toLowerCase() === 'true'

export const TOKEN_KEY = 'swachh_netra_token'
export const TOKEN_EXPIRY_KEY = 'swachh_netra_token_expiry'
export const LANGUAGE_KEY = 'swachh_netra_language'
export const TOKEN_TTL_MS = 60 * 60 * 1000 // 60 minutes

export function getStoredToken() {
  const token = localStorage.getItem(TOKEN_KEY)
  const expiry = localStorage.getItem(TOKEN_EXPIRY_KEY)
  if (!token) return null
  if (expiry && Date.now() > Number(expiry)) {
    clearStoredToken()
    return null
  }
  return token
}

export function setStoredToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(TOKEN_EXPIRY_KEY, String(Date.now() + TOKEN_TTL_MS))
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(TOKEN_EXPIRY_KEY)
}
