
import { useState } from 'react'

import {
  Link,
  Navigate,
  useNavigate,
  useLocation
} from 'react-router-dom'

import {
  ArrowLeft,
  ArrowRight,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  ShieldCheck
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import BrandLogo from '../components/ui/BrandLogo'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()

  const {
    login,
    loading,
    isAuthenticated,
    isAdmin,
    sessionMessage,
    setSessionMessage
  } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Determine where the user should go after login
  const getDestination = (admin) => {
    const previousPage = location.state?.from

    if (
      previousPage?.pathname &&
      previousPage.pathname.startsWith('/') &&
      !previousPage.pathname.startsWith('//') &&
      previousPage.pathname !== '/login' &&
      previousPage.pathname !== '/register'
    ) {
      if (
        previousPage.pathname.startsWith('/admin') &&
        !admin
      ) {
        return '/'
      }

      return (
        previousPage.pathname +
        (previousPage.search || '') +
        (previousPage.hash || '')
      )
    }

    return admin ? '/admin' : '/'
  }

  // Handle login form submission
  const handleSubmit = async (event) => {
    event.preventDefault()

    if (submitting) return

    setError('')
    setSessionMessage('')

    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }

    setSubmitting(true)

    try {
      const profile = await login(
        email.trim().toLowerCase(),
        password
      )

      navigate(
        getDestination(profile.role === 'admin'),
        { replace: true }
      )

    } catch (err) {
      if (err.response?.data?.code === 'ACCOUNT_SUSPENDED') {
        setError(
          'Your account has been suspended. Please contact support.'
        )

      } else if (err.response?.status === 401) {
        setError('Incorrect email address or password.')

      } else if (!err.response) {
        setError(
          'Unable to complete sign in. Please check your connection and try again.'
        )

      } else {
        setError(
          err.response?.data?.message ||
          'Unable to sign in. Please try again.'
        )
      }

    } finally {
      setSubmitting(false)
    }
  }

  // Wait while the existing session is checked
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper">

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

  // Prevent signed-in users from seeing the login form
  if (isAuthenticated) {
    return (
      <Navigate
        to={getDestination(isAdmin)}
        replace
      />
    )
  }

  const benefits = [
    'Share electricity updates in your area',
    'Confirm reports submitted by your community',
    'Manage your personal reporting activity'
  ]

  return (
    <div className="min-h-screen bg-paper">

      {/* Authentication navigation */}
      <header className="border-b border-slate-200 bg-white">

        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 lg:px-8">

          <Link to="/">
            <BrandLogo />
          </Link>

          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-semibold text-brand-700 hover:underline"
          >
            <ArrowLeft size={17} />

            <span className="hidden sm:inline">
              Back to home
            </span>

            <span className="sm:hidden">
              Home
            </span>

          </Link>

        </div>

      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 sm:py-12 lg:px-8">

        <div className="grid overflow-hidden rounded-lg border border-slate-200 bg-white lg:min-h-[650px] lg:grid-cols-2">

          {/* Left branding panel */}
          <section className="relative hidden overflow-hidden bg-brand-800 text-white lg:flex lg:flex-col">

            <div className="relative h-64 overflow-hidden bg-brand-700">

              <img
                src={`${import.meta.env.BASE_URL}energy-grid.jpg`}
                alt="Electricity transmission infrastructure"
                className="h-full w-full object-cover"
                onError={(event) => {
                  event.currentTarget.style.display = 'none'
                }}
              />

              <div className="absolute inset-0 bg-black/20" />

              <div className="absolute bottom-5 left-7 flex items-center gap-2 bg-brand-900/90 px-4 py-2 text-xs text-gold">

                <span className="h-2 w-2 rounded-full bg-gold" />

                Community electricity monitoring

              </div>

            </div>

            <div className="flex flex-1 flex-col justify-center p-10 xl:p-12">

              <div className="mb-5 flex items-center gap-3">

                <span className="h-px w-8 bg-gold" />

                <span className="text-xs font-bold uppercase tracking-[0.16em] text-gold">
                  Connected communities
                </span>

              </div>

              <h1 className="text-4xl font-extrabold leading-tight tracking-tight">

                Better information starts with you.

              </h1>

              <p className="mt-5 text-sm leading-relaxed text-white/70">

                Join your community in sharing electricity
                updates and helping households across Ghana
                stay informed.

              </p>

              <div className="mt-7 space-y-4 border-t border-white/15 pt-7">

                {benefits.map((benefit) => (
                  <div
                    key={benefit}
                    className="flex items-center gap-3"
                  >

                    <CheckCircle2
                      size={19}
                      className="shrink-0 text-gold"
                    />

                    <span className="text-sm text-white/80">
                      {benefit}
                    </span>

                  </div>
                ))}

              </div>

            </div>

          </section>

          {/* Right login panel */}
          <section className="flex items-center justify-center px-6 py-12 sm:px-12 lg:px-14">

            <div className="w-full max-w-md">

              <p className="mb-3 text-xs font-bold uppercase tracking-widest text-brand-500">

                Your GridWatch account

              </p>

              <h2 className="text-3xl font-extrabold tracking-tight text-brand-900 sm:text-4xl">

                Welcome back.

              </h2>

              <p className="mt-3 text-sm leading-relaxed text-slate-500">

                Sign in to continue to GridWatch-GH.

              </p>

              {/* Error and session messages */}
              {(error || sessionMessage) && (
                <div
                  role="alert"
                  className="mt-6 flex items-start gap-3 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >

                  <AlertCircle
                    size={20}
                    className="mt-0.5 shrink-0"
                  />

                  <p>
                    {error || sessionMessage}
                  </p>

                </div>
              )}

              <form
                onSubmit={handleSubmit}
                className="mt-8 space-y-6"
              >

                {/* Email field */}
                <div>

                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold text-brand-900"
                  >
                    Email address
                  </label>

                  <div className="flex items-center gap-3 rounded-md border border-slate-300 bg-white px-4 transition focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-100">

                    <Mail
                      size={19}
                      className="shrink-0 text-slate-400"
                    />

                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value)
                        setError('')
                      }}
                      placeholder="you@example.com"
                      autoComplete="email"
                      required
                      disabled={submitting}
                      className="w-full bg-transparent py-3.5 text-sm text-ink outline-none placeholder:text-slate-400"
                    />

                  </div>

                </div>

                {/* Password field */}
                <div>

                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-semibold text-brand-900"
                  >
                    Password
                  </label>

                  <div className="flex items-center gap-3 rounded-md border border-slate-300 bg-white px-4 transition focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-100">

                    <LockKeyhole
                      size={19}
                      className="shrink-0 text-slate-400"
                    />

                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value)
                        setError('')
                      }}
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      required
                      disabled={submitting}
                      className="w-full bg-transparent py-3.5 text-sm text-ink outline-none placeholder:text-slate-400"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        setShowPassword(!showPassword)
                      }}
                      aria-label={
                        showPassword
                          ? 'Hide password'
                          : 'Show password'
                      }
                      aria-pressed={showPassword}
                      className="shrink-0 text-slate-400 hover:text-brand-700"
                    >

                      {showPassword
                        ? <EyeOff size={19} />
                        : <Eye size={19} />
                      }

                    </button>

                  </div>

                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-3 rounded-md bg-brand-700 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-brand-800 disabled:opacity-60"
                >

                  {submitting ? (
                    <>
                      <LoaderCircle
                        size={19}
                        className="animate-spin"
                      />

                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign in
                      <ArrowRight size={19} />
                    </>
                  )}

                </button>

              </form>

              {/* Registration link */}
              <div className="mt-8 border-t border-slate-200 pt-7 text-center">

                <p className="text-sm text-slate-500">

                  Don't have an account?

                  {' '}

                  <Link
                    to="/register"
                    className="font-bold text-brand-700 hover:underline"
                  >
                    Create an account
                  </Link>

                </p>

              </div>

              <div className="mt-9 flex items-center justify-center gap-2 text-xs text-slate-400">

                <ShieldCheck size={16} />

                Account access requires authentication

              </div>

            </div>

          </section>

        </div>

        {/* Authentication footer */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">

          <p>
            © {new Date().getFullYear()} GridWatch-GH
          </p>

          <p>
            Keeping communities informed.
          </p>

        </div>

      </main>

    </div>
  )
}

export default Login
