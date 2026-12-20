
import {
  Navigate,
  Outlet,
  Link,
  useLocation
} from 'react-router-dom'

import {
  ShieldAlert,
  LoaderCircle,
  ArrowLeft
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'

function AdminRoute({ children }) {
  const {
    loading,
    isAuthenticated,
    isAdmin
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
            Checking administrator permissions...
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

  if (!isAdmin) {
    return (
      <section className="flex min-h-[65vh] items-center justify-center bg-paper px-6 py-12">

        <div className="w-full max-w-md rounded-md border border-slate-200 bg-white p-10 text-center">

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-md bg-red-50">

            <ShieldAlert
              size={32}
              className="text-red-700"
            />

          </div>

          <p className="mt-6 text-xs font-bold uppercase tracking-widest text-red-700">
            Error 403
          </p>

          <h1 className="mt-3 text-3xl font-extrabold text-brand-900">
            Access denied
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-slate-500">
            You do not have permission to access
            the administrator dashboard.
          </p>

          <Link
            to="/"
            className="mt-7 inline-flex items-center gap-2 rounded-md bg-brand-700 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-800"
          >
            <ArrowLeft size={17} />
            Return to homepage
          </Link>

        </div>

      </section>
    )
  }

  return children || <Outlet />
}

export default AdminRoute
