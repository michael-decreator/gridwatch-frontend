
import { useState } from 'react'
import {
  Link,
  Navigate,
  useNavigate
} from 'react-router-dom'

import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
  LoaderCircle,
  CheckCircle2,
  Users
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import BrandLogo from '../components/ui/BrandLogo'

const inputStyle =
  'w-full rounded-md border border-slate-300 bg-white px-4 py-3 text-sm text-ink outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100'

function Register() {
  const navigate = useNavigate()

  const {
    register,
    isAuthenticated,
    isAdmin,
    loading
  } = useAuth()

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    city: '',
    neighborhood: '',
    backup_setup: 'None',
    password: '',
    confirmPassword: ''
  })

  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm(previous => ({
      ...previous,
      [name]: value
    }))

    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (submitting || success) return

    setError('')

    if (
      !form.full_name.trim() ||
      !form.email.trim() ||
      !form.city.trim() ||
      !form.neighborhood.trim()
    ) {
      setError('Please complete all required fields.')
      return
    }

    if (form.password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    if (form.password !== form.confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    setSubmitting(true)

    try {
      await register({
        full_name: form.full_name.trim(),
        email: form.email.trim().toLowerCase(),
        city: form.city.trim(),
        neighborhood: form.neighborhood.trim(),
        backup_setup: form.backup_setup,
        password: form.password
      })

      setSuccess(true)

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to create your account. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper">
        <LoaderCircle
          size={32}
          className="animate-spin text-brand-600"
        />
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin' : '/'} replace />
  }

  const fields = [
    {
      name: 'full_name',
      label: 'Full name',
      placeholder: 'Enter your full name',
      type: 'text',
      autoComplete: 'name'
    },
    {
      name: 'email',
      label: 'Email address',
      placeholder: 'you@example.com',
      type: 'email',
      autoComplete: 'email'
    },
    {
      name: 'city',
      label: 'City or town',
      placeholder: 'e.g. Accra',
      type: 'text'
    },
    {
      name: 'neighborhood',
      label: 'Neighbourhood',
      placeholder: 'e.g. Weija',
      type: 'text'
    }
  ]

  return (
    <div className="min-h-screen bg-paper">

      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">

          <Link to="/">
            <BrandLogo />
          </Link>

          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-semibold text-brand-700"
          >
            <ArrowLeft size={17} />
            <span className="hidden sm:inline">Back to home</span>
            <span className="sm:hidden">Home</span>
          </Link>

        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10 lg:px-8">

        <div className="grid overflow-hidden rounded-lg border border-slate-200 bg-white lg:grid-cols-[0.85fr_1.15fr]">

          {/* Branding panel */}
          <section className="hidden flex-col bg-brand-800 text-white lg:flex">

            <div className="relative h-64 overflow-hidden">

              <img
                src={`${import.meta.env.BASE_URL}energy-grid.jpg`}
                alt="Electricity transmission infrastructure"
                className="h-full w-full object-cover"
                onError={event => {
                  event.currentTarget.style.display = 'none'
                }}
              />

              <div className="absolute inset-0 bg-black/20" />

            </div>

            <div className="flex flex-1 flex-col justify-center p-10">

              <Users size={36} className="mb-6 text-gold" />

              <p className="text-xs font-bold uppercase tracking-widest text-gold">
                Join your community
              </p>

              <h1 className="mt-4 text-4xl font-extrabold leading-tight">
                A better-connected Ghana starts here.
              </h1>

              <p className="mt-5 text-sm leading-relaxed text-white/70">
                Create your GridWatch account and help
                communities stay informed about electricity
                availability and interruptions.
              </p>

              <div className="mt-8 space-y-5 border-t border-white/15 pt-8">

                {[
                  'Report electricity conditions',
                  'Confirm updates from your community',
                  'Track your personal reporting activity',
                  'Access electrical safety information'
                ].map(item => (
                  <div
                    key={item}
                    className="flex items-center gap-3"
                  >
                    <CheckCircle2
                      size={19}
                      className="shrink-0 text-gold"
                    />
                    <span className="text-sm text-white/80">
                      {item}
                    </span>
                  </div>
                ))}

              </div>

            </div>

          </section>

          {/* Registration panel */}
          <section className="px-6 py-10 sm:px-12">

            {success ? (

              <div className="flex min-h-[500px] flex-col items-center justify-center text-center">

                <div className="rounded-full bg-brand-50 p-5">
                  <CheckCircle2
                    size={42}
                    className="text-brand-600"
                  />
                </div>

                <h2 className="mt-6 text-3xl font-extrabold text-brand-900">
                  Account created!
                </h2>

                <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-500">
                  Your GridWatch-GH account has been
                  created successfully. You can now sign in.
                </p>

                <button
                  onClick={() => navigate('/login')}
                  className="mt-7 flex items-center gap-3 rounded-md bg-brand-700 px-6 py-3 text-sm font-bold text-white"
                >
                  Continue to sign in
                  <ArrowRight size={18} />
                </button>

              </div>

            ) : (

              <>

                <p className="text-xs font-bold uppercase tracking-widest text-brand-500">
                  Get started
                </p>

                <h2 className="mt-3 text-3xl font-extrabold text-brand-900">
                  Create your account.
                </h2>

                <p className="mt-3 text-sm text-slate-500">
                  Join GridWatch-GH and keep your community informed.
                </p>

                {error && (
                  <div
                    role="alert"
                    className="mt-6 flex items-start gap-3 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                  >
                    <AlertCircle size={20} className="shrink-0" />
                    {error}
                  </div>
                )}

                <form
                  onSubmit={handleSubmit}
                  className="mt-8 space-y-6"
                >

                  {/* Personal information */}
                  <div>

                    <h3 className="mb-4 border-b border-slate-200 pb-3 text-sm font-bold text-brand-700">
                      01 — Personal information
                    </h3>

                    <div className="grid gap-4 sm:grid-cols-2">

                      {fields.slice(0, 2).map(field => (
                        <div key={field.name}>

                          <label
                            htmlFor={field.name}
                            className="mb-2 block text-sm font-semibold"
                          >
                            {field.label}
                          </label>

                          <input
                            id={field.name}
                            name={field.name}
                            type={field.type}
                            value={form[field.name]}
                            placeholder={field.placeholder}
                            autoComplete={field.autoComplete}
                            onChange={handleChange}
                            disabled={submitting}
                            required
                            className={inputStyle}
                          />

                        </div>
                      ))}

                    </div>

                  </div>

                  {/* Location information */}
                  <div>

                    <h3 className="mb-4 border-b border-slate-200 pb-3 text-sm font-bold text-brand-700">
                      02 — Your community
                    </h3>

                    <div className="grid gap-4 sm:grid-cols-2">

                      {fields.slice(2).map(field => (
                        <div key={field.name}>

                          <label
                            htmlFor={field.name}
                            className="mb-2 block text-sm font-semibold"
                          >
                            {field.label}
                          </label>

                          <input
                            id={field.name}
                            name={field.name}
                            type="text"
                            value={form[field.name]}
                            placeholder={field.placeholder}
                            onChange={handleChange}
                            disabled={submitting}
                            required
                            className={inputStyle}
                          />

                        </div>
                      ))}

                    </div>

                    <div className="mt-4">

                      <label
                        htmlFor="backup_setup"
                        className="mb-2 block text-sm font-semibold"
                      >
                        Backup power setup
                      </label>

                      <select
                        id="backup_setup"
                        name="backup_setup"
                        value={form.backup_setup}
                        onChange={handleChange}
                        disabled={submitting}
                        className={inputStyle}
                      >
                        <option value="None">No backup power</option>
                        <option value="Generator">Generator</option>
                        <option value="Solar">Solar power</option>
                        <option value="Inverter">Inverter</option>
                        <option value="UPS">UPS</option>
                        <option value="Other">Other</option>
                      </select>

                      <p className="mt-2 text-xs text-slate-500">
                        Select the backup electricity source you use.
                      </p>

                    </div>

                  </div>

                  {/* Account security */}
                  <div>

                    <h3 className="mb-4 border-b border-slate-200 pb-3 text-sm font-bold text-brand-700">
                      03 — Account security
                    </h3>

                    <div className="grid gap-4 sm:grid-cols-2">

                      <div>

                        <label
                          htmlFor="password"
                          className="mb-2 block text-sm font-semibold"
                        >
                          Password
                        </label>

                        <div className="relative">

                          <input
                            id="password"
                            name="password"
                            type={showPassword ? 'text' : 'password'}
                            value={form.password}
                            onChange={handleChange}
                            placeholder="Create a password"
                            autoComplete="new-password"
                            disabled={submitting}
                            required
                            minLength={8}
                            className={`${inputStyle} pr-11`}
                          />

                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            className="absolute right-3 top-3 text-slate-500"
                          >
                            {showPassword
                              ? <EyeOff size={19} />
                              : <Eye size={19} />
                            }
                          </button>

                        </div>

                      </div>

                      <div>

                        <label
                          htmlFor="confirmPassword"
                          className="mb-2 block text-sm font-semibold"
                        >
                          Confirm password
                        </label>

                        <input
                          id="confirmPassword"
                          name="confirmPassword"
                          type={showPassword ? 'text' : 'password'}
                          value={form.confirmPassword}
                          onChange={handleChange}
                          placeholder="Repeat your password"
                          autoComplete="new-password"
                          disabled={submitting}
                          required
                          className={inputStyle}
                        />

                      </div>

                    </div>

                    <p className="mt-3 text-xs text-slate-500">
                      Use at least 8 characters and choose a
                      password you do not use elsewhere.
                    </p>

                    {form.confirmPassword && (
                      <p className={`mt-2 text-xs ${
                        form.password === form.confirmPassword
                          ? 'text-green-700'
                          : 'text-red-700'
                      }`}>
                        {form.password === form.confirmPassword
                          ? 'Passwords match'
                          : 'Passwords do not match'
                        }
                      </p>
                    )}

                  </div>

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
                        Creating account...
                      </>
                    ) : (
                      <>
                        Create account
                        <ArrowRight size={19} />
                      </>
                    )}

                  </button>

                </form>

                <div className="mt-7 border-t border-slate-200 pt-6 text-center">

                  <p className="text-sm text-slate-500">
                    Already have an account?{' '}

                    <Link
                      to="/login"
                      className="font-bold text-brand-700 hover:underline"
                    >
                      Sign in
                    </Link>

                  </p>

                </div>

              </>

            )}

          </section>

        </div>

        <div className="mt-7 flex flex-wrap justify-between gap-3 text-xs text-slate-500">

          <p>© {new Date().getFullYear()} GridWatch-GH</p>

          <p>Keeping communities informed.</p>

        </div>

      </main>

    </div>
  )
}

export default Register
