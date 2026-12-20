
import {
  Navigate,
  Outlet,
  useLocation
} from 'react-router-dom'

import { LoaderCircle } from 'lucide-react'

import { useAuth } from '../context/AuthContext'

function ProtectedRoute({ children }) {
  const {
    isAuthenticated,
    loading
  } = useAuth()

  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">

          <LoaderCircle
            size={32}
            className="animate-spin text-brand-600"
          />

          <p className="text-sm text-slate-500">
            Checking your session...
          </p>

        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    )
  }

  return children || <Outlet />
}

export default ProtectedRoute
