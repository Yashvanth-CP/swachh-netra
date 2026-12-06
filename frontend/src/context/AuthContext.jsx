import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  changePassword as apiChangePassword,
  getMe,
  loginUser,
  logoutUser,
  registerUser,
  updateMe,
} from '../api/auth'
import { setUnauthorizedHandler } from '../api/client'
import { LANGUAGE_KEY, getStoredToken } from '../api/config'

const AuthContext = createContext(null)

export function getRoleHomePath(role) {
  if (role === 'admin') return '/admin'
  if (role === 'crew') return '/crew'
  return '/citizen'
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const { i18n } = useTranslation()

  const applyLanguage = useCallback(
    (lang) => {
      if (lang && ['en', 'kn'].includes(lang)) {
        localStorage.setItem(LANGUAGE_KEY, lang)
        if (i18n.language !== lang) {
          i18n.changeLanguage(lang)
        }
      }
    },
    [i18n]
  )

  const refreshUser = useCallback(async () => {
    const token = getStoredToken()
    if (!token) {
      setUser(null)
      setLoading(false)
      return null
    }
    try {
      const me = await getMe({ suppressToast: true })
      setUser(me)
      if (me?.language) applyLanguage(me.language)
      return me
    } catch {
      logoutUser()
      setUser(null)
      return null
    } finally {
      setLoading(false)
    }
  }, [applyLanguage])

  useEffect(() => {
    refreshUser()
  }, [refreshUser])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      logoutUser()
      setUser(null)
      navigate('/login', { replace: true })
    })
    return () => setUnauthorizedHandler(null)
  }, [navigate])

  const login = async (credentials) => {
    await loginUser(credentials)
    const me = await getMe()
    setUser(me)
    if (me?.language) applyLanguage(me.language)
    return me
  }

  const register = async (payload) => {
    return registerUser(payload)
  }

  const logout = () => {
    logoutUser()
    setUser(null)
    navigate('/login', { replace: true })
  }

  const updateProfile = async (payload) => {
    const updated = await updateMe(payload)
    setUser(updated)
    if (updated?.language) applyLanguage(updated.language)
    return updated
  }

  const updateLanguage = async (lang) => {
    applyLanguage(lang)
    if (user) {
      try {
        const updated = await updateMe({ language: lang })
        setUser(updated)
      } catch {
        // Keep local language change even if profile sync fails
      }
    }
  }

  const changePassword = async (payload) => {
    return apiChangePassword(payload)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refreshUser,
        updateProfile,
        updateLanguage,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
