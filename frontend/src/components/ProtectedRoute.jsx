import { useEffect } from 'react'
import toast from 'react-hot-toast'
import { Navigate, useLocation } from 'react-router-dom'
import { getRoleHomePath, useAuth } from '../context/AuthContext'

function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  const isWrongRole = Boolean(
    !loading && user && allowedRoles && !allowedRoles.includes(user.role)
  )

  useEffect(() => {
    if (isWrongRole) {
      toast.error('You are not allowed to do this', { id: 'role-forbidden' })
    }
  }, [isWrongRole])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
        <div className="rounded-lg border border-[#E2E8F0] bg-white px-6 py-4 text-sm font-medium text-[#64748B] shadow-sm">
          Loading workspace...
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (isWrongRole) {
    return <Navigate to={getRoleHomePath(user.role)} replace />
  }

  return children
}

export default ProtectedRoute
