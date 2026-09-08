import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { readStorage, STORAGE_KEYS } from '../lib/storage'

export function UserRoute() {
  const { user, isAuthenticated } = useAuth()
  const location = useLocation()

  if (!isAuthenticated || !user || user.emailVerified === false) {
    const pending = readStorage(STORAGE_KEYS.pendingVerification, null)
    return (
      <Navigate
        to={pending?.email ? '/register' : '/login'}
        state={{
          from: location.pathname,
          verifyEmail: Boolean(pending?.email),
          pendingEmail: pending?.email,
        }}
        replace
      />
    )
  }

  return <Outlet />
}
