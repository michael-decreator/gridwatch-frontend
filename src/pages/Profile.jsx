
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import {
  UserRound,
  Mail,
  MapPin,
  Zap,
  ShieldCheck,
  FileText,
  Users,
  Pencil,
  Save,
  X,
  LogOut,
  ArrowRight,
  Plus,
  CalendarDays,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Activity,
  ZapOff,
  Shield
} from 'lucide-react'

import api from '../services/api'
import { useAuth } from '../context/AuthContext'

const inputStyle =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100'

function formatDate(value) {
  if (!value) return 'Not available'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Not available'
  }

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Africa/Accra'
  }).format(date)
}

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${color}`}>
        <Icon size={22} />
      </div>

      <p className="text-3xl font-extrabold text-brand-900">
        {value ?? '—'}
      </p>

      <p className="mt-2 text-sm text-slate-500">
        {label}
      </p>
    </div>
  )
}

function InformationField({ label, value, icon: Icon }) {
  return (
    <div className="flex items-start gap-3">
      <div className="rounded-xl bg-brand-50 p-3">
        <Icon size={18} className="text-brand-600" />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-semibold text-brand-900">
          {value || 'Not specified'}
        </p>
      </div>
    </div>
  )
}

function QuickLink({ to, label, icon: Icon }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 rounded-xl border border-slate-100 p-4 transition hover:border-brand-100 hover:bg-brand-50"
    >
      <Icon size={19} className="text-brand-600" />

      <span className="flex-1 text-sm font-semibold text-brand-900">
        {label}
      </span>

      <ArrowRight size={16} className="text-slate-400" />
    </Link>
  )
}

export default function Profile() {
  const { user, refreshUser, logout } = useAuth()
  const navigate = useNavigate()

  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [activityError, setActivityError] = useState('')
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const [form, setForm] = useState({
    full_name: '',
    city: '',
    neighborhood: '',
    backup_setup: ''
  })

  useEffect(() => {
    if (!user?.id) return

    const controller = new AbortController()

    async function loadActivity() {
      setLoading(true)
      setActivityError('')
      setReports([])

      try {
        const response = await api.get('/outages/my-reports', {
          signal: controller.signal
        })

        const data = Array.isArray(response.data)
          ? response.data
          : response.data?.reports

        if (!Array.isArray(data)) {
          throw new Error('Invalid reports response')
        }

        if (!controller.signal.aborted) {
          setReports(
            data.filter(report =>
              String(report.user_id) === String(user.id) &&
              report.is_deleted !== true
            )
          )
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setActivityError(
            err.response?.data?.message ||
            'Unable to load your reporting activity.'
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadActivity()

    return () => controller.abort()
  }, [user?.id, refreshKey])

  function startEditing() {
    setForm({
      full_name: user?.full_name || '',
      city: user?.city || '',
      neighborhood: user?.neighborhood || '',
      backup_setup: user?.backup_setup || ''
    })

    setError('')
    setSuccess('')
    setEditing(true)
  }

  function handleChange(event) {
    const { name, value } = event.target

    setForm(previous => ({
      ...previous,
      [name]: value
    }))

    setError('')
  }

  async function handleSave(event) {
    event.preventDefault()

    if (saving) return

    setError('')
    setSuccess('')

    const payload = {
      full_name: form.full_name.trim(),
      city: form.city.trim(),
      neighborhood: form.neighborhood.trim(),
      backup_setup: form.backup_setup.trim()
    }

    if (
      !payload.full_name ||
      !payload.city ||
      !payload.neighborhood
    ) {
      setError('Please complete all required fields.')
      return
    }

    setSaving(true)

    try {
      await api.put('/profile', payload)

      try {
        await refreshUser()
      } catch {
        setEditing(false)
        setError('Profile saved, but the display could not refresh. Please reload the page.')
        return
      }

      setEditing(false)
      setSuccess('Your profile has been updated successfully.')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update your profile.'
      )
    } finally {
      setSaving(false)
    }
  }

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  const initials = (user?.full_name || 'User')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(name => name.charAt(0).toUpperCase())
    .join('')

  const verified = reports.filter(
    report => report.is_verified === true
  ).length

  const confirmations = reports.reduce(
    (total, report) =>
      total + (Number(report.confirmation_count) || 0),
    0
  )

  const activity = [
    {
      label: 'Power On',
      count: reports.filter(r => r.status === 'Power On').length,
      color: 'bg-emerald-500',
      icon: Zap
    },
    {
      label: 'Outage',
      count: reports.filter(r => r.status === 'Outage').length,
      color: 'bg-red-500',
      icon: ZapOff
    },
    {
      label: 'Low Voltage',
      count: reports.filter(r => r.status === 'Low Voltage').length,
      color: 'bg-amber-500',
      icon: Activity
    }
  ]

  const recentReports = [...reports]
    .sort((a, b) =>
      new Date(b.created_at) - new Date(a.created_at)
    )
    .slice(0, 4)

  const statsReady = !loading && !activityError

  return (
    <main className="min-h-screen bg-paper">

      {/* Profile header */}
      <section className="relative overflow-hidden bg-brand-800 text-white">
        <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full bg-white/5" />

        <div className="relative mx-auto max-w-7xl px-5 py-14 sm:px-8">

          <p className="text-xs font-bold uppercase tracking-[0.25em] text-gold">
            Your GridWatch account
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-5">

            <div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-white/20 bg-brand-600 text-3xl font-extrabold">
              {initials}
            </div>

            <div className="flex-1">
              <h1 className="font-display text-3xl font-extrabold sm:text-4xl">
                {user?.full_name || 'My profile'}
              </h1>

              <p className="mt-2 text-sm text-white/70">
                {user?.role === 'admin'
                  ? 'GridWatch administrator'
                  : 'GridWatch community member'}
              </p>

              <p className="mt-3 flex items-center gap-2 text-sm text-white/80">
                <MapPin size={16} />
                {[user?.neighborhood, user?.city]
                  .filter(Boolean)
                  .join(', ') || 'Location not specified'}
              </p>
            </div>

            <button
              type="button"
              onClick={startEditing}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-3 text-sm font-bold text-brand-900 hover:brightness-105 disabled:opacity-50"
            >
              <Pencil size={17} />
              Edit profile
            </button>

          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">

        {success && (
          <div role="status" className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <CheckCircle2 size={20} />
            {success}
          </div>
        )}

        {error && (
          <div role="alert" className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {/* Statistics */}
        <section className="mb-8">

          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-brand-900">
                Your community impact
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Statistics from your active reports
              </p>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => setRefreshKey(previous => previous + 1)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-brand-700 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? 'animate-spin' : ''}
              />
              Refresh
            </button>
          </div>

          {activityError && (
            <p role="alert" className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">
              {activityError}
            </p>
          )}

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

            <StatCard
              label="Active reports"
              value={statsReady ? reports.length : null}
              icon={FileText}
              color="bg-brand-50 text-brand-700"
            />

            <StatCard
              label="Verified reports"
              value={statsReady ? verified : null}
              icon={ShieldCheck}
              color="bg-emerald-50 text-emerald-700"
            />

            <StatCard
              label="Unverified reports"
              value={statsReady ? reports.length - verified : null}
              icon={Shield}
              color="bg-amber-50 text-amber-700"
            />

            <StatCard
              label="Confirmations received"
              value={statsReady ? confirmations : null}
              icon={Users}
              color="bg-blue-50 text-blue-700"
            />

          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-3">

          <div className="space-y-6 lg:col-span-2">

            {/* Personal information */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <div className="mb-6 flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-brand-900">
                  Personal information
                </h2>

                {!editing && (
                  <button
                    type="button"
                    onClick={startEditing}
                    className="flex items-center gap-2 text-sm font-semibold text-brand-600"
                  >
                    <Pencil size={16} />
                    Edit
                  </button>
                )}
              </div>

              {editing ? (

                <form onSubmit={handleSave}>

                  <div className="grid gap-5 sm:grid-cols-2">

                    <label className="block">
                      <span className="mb-2 block text-sm font-semibold">
                        Full name *
                      </span>

                      <input
                        className={inputStyle}
                        name="full_name"
                        value={form.full_name}
                        onChange={handleChange}
                        maxLength={100}
                        required
                        disabled={saving}
                      />
                    </label>

                    <label className="block">
                      <span className="mb-2 block text-sm font-semibold">
                        Email address
                      </span>

                      <input
                        className={`${inputStyle} bg-slate-50 text-slate-500`}
                        value={user?.email || ''}
                        readOnly
                      />

                      <span className="mt-1 block text-xs text-slate-400">
                        Your email cannot be changed here.
                      </span>
                    </label>

                    <label className="block">
                      <span className="mb-2 block text-sm font-semibold">
                        City *
                      </span>

                      <input
                        className={inputStyle}
                        name="city"
                        value={form.city}
                        onChange={handleChange}
                        maxLength={100}
                        required
                        disabled={saving}
                      />
                    </label>

                    <label className="block">
                      <span className="mb-2 block text-sm font-semibold">
                        Neighbourhood *
                      </span>

                      <input
                        className={inputStyle}
                        name="neighborhood"
                        value={form.neighborhood}
                        onChange={handleChange}
                        maxLength={100}
                        required
                        disabled={saving}
                      />
                    </label>

                    <label className="block sm:col-span-2">
                      <span className="mb-2 block text-sm font-semibold">
                        Backup power setup
                      </span>

                      <input
                        className={inputStyle}
                        name="backup_setup"
                        value={form.backup_setup}
                        onChange={handleChange}
                        maxLength={100}
                        placeholder="Generator, Solar, Inverter, None..."
                        disabled={saving}
                      />
                    </label>

                  </div>

                  <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5">

                    <button
                      type="submit"
                      disabled={saving}
                      className="flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-800 disabled:opacity-50"
                    >
                      {saving
                        ? <LoaderCircle size={17} className="animate-spin" />
                        : <Save size={17} />}

                      {saving ? 'Saving...' : 'Save changes'}
                    </button>

                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => {
                        setEditing(false)
                        setError('')
                      }}
                      className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 disabled:opacity-50"
                    >
                      <X size={17} />
                      Cancel
                    </button>

                  </div>

                </form>

              ) : (

                <div className="grid gap-6 sm:grid-cols-2">

                  <InformationField
                    label="Full name"
                    value={user?.full_name}
                    icon={UserRound}
                  />

                  <InformationField
                    label="Email address"
                    value={user?.email}
                    icon={Mail}
                  />

                  <InformationField
                    label="City"
                    value={user?.city}
                    icon={MapPin}
                  />

                  <InformationField
                    label="Neighbourhood"
                    value={user?.neighborhood}
                    icon={MapPin}
                  />

                  <InformationField
                    label="Backup power setup"
                    value={user?.backup_setup}
                    icon={Zap}
                  />

                  <InformationField
                    label="Account role"
                    value={user?.role === 'admin' ? 'Administrator' : 'Community member'}
                    icon={ShieldCheck}
                  />

                  <InformationField
                    label="Member since"
                    value={formatDate(user?.created_at)}
                    icon={CalendarDays}
                  />

                </div>
              )}

            </section>

            {/* Reporting activity */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <h2 className="font-display text-xl font-bold text-brand-900">
                Reporting activity
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Breakdown of your active electricity reports.
              </p>

              {loading ? (
                <p className="mt-6 text-sm text-slate-500">
                  Loading activity...
                </p>
              ) : activityError ? (
                <p className="mt-6 text-sm text-slate-500">
                  Activity is currently unavailable.
                </p>
              ) : (
                <div className="mt-7 space-y-6">

                  {activity.map(item => {
                    const Icon = item.icon

                    const percentage = reports.length
                      ? item.count / reports.length * 100
                      : 0

                    return (
                      <div key={item.label}>

                        <div className="mb-2 flex items-center justify-between text-sm">

                          <span className="flex items-center gap-2 font-semibold text-slate-700">
                            <Icon size={17} />
                            {item.label}
                          </span>

                          <span className="font-bold text-brand-900">
                            {item.count}
                          </span>

                        </div>

                        <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${item.color}`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>

                      </div>
                    )
                  })}

                </div>
              )}

            </section>

            {/* Recent reports */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <div className="mb-5 flex items-center justify-between gap-3">

                <h2 className="font-display text-xl font-bold text-brand-900">
                  Recent reports
                </h2>

                <Link
                  to="/my-reports"
                  className="text-sm font-semibold text-brand-600 hover:underline"
                >
                  View all
                </Link>

              </div>

              {loading ? (

                <LoaderCircle className="mx-auto my-8 animate-spin text-brand-600" />

              ) : activityError ? (

                <p className="py-6 text-sm text-slate-500">
                  Recent reports are unavailable.
                </p>

              ) : recentReports.length === 0 ? (

                <div className="rounded-xl bg-slate-50 p-8 text-center">

                  <FileText className="mx-auto mb-3 text-slate-400" size={32} />

                  <p className="text-sm text-slate-500">
                    You have no active reports yet.
                  </p>

                  <Link
                    to="/report"
                    className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand-700"
                  >
                    <Plus size={17} />
                    Submit a report
                  </Link>

                </div>

              ) : (

                <div className="divide-y divide-slate-100">

                  {recentReports.map(report => (
                    <Link
                      key={report.id}
                      to={`/outages/${report.id}`}
                      className="flex items-center gap-4 py-4 hover:bg-slate-50"
                    >

                      <div className="rounded-xl bg-brand-50 p-3">
                        <FileText size={20} className="text-brand-600" />
                      </div>

                      <div className="min-w-0 flex-1">

                        <p className="truncate text-sm font-bold capitalize text-brand-900">
                          {report.area}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {formatDate(report.created_at)}
                        </p>

                      </div>

                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                        {report.status}
                      </span>

                      <ArrowRight size={16} className="shrink-0 text-slate-400" />

                    </Link>
                  ))}

                </div>
              )}

            </section>

          </div>

          {/* Sidebar */}
          <aside className="space-y-6">

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

              <h2 className="mb-5 font-display text-lg font-bold text-brand-900">
                Quick actions
              </h2>

              <div className="space-y-3">

                <QuickLink
                  to="/my-reports"
                  label="Manage my reports"
                  icon={FileText}
                />

                <QuickLink
                  to="/report"
                  label="Submit a report"
                  icon={Plus}
                />

                <QuickLink
                  to="/outages"
                  label="Community reports"
                  icon={Users}
                />

                <QuickLink
                  to="/safety"
                  label="Safety Centre"
                  icon={ShieldCheck}
                />

                {user?.role === 'admin' && (
                  <QuickLink
                    to="/admin"
                    label="Administrator dashboard"
                    icon={Shield}
                  />
                )}

              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-100"
              >
                <LogOut size={18} />
                Sign out
              </button>

            </section>

            <section className="rounded-2xl bg-brand-800 p-6 text-white">

              <Zap size={30} className="text-gold" />

              <h3 className="mt-4 font-display text-lg font-bold">
                Every report matters.
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-white/75">
                Your contributions help communities stay informed
                about electricity conditions and make better
                decisions during power interruptions.
              </p>

              <Link
                to="/report"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gold px-4 py-3 text-sm font-bold text-brand-900"
              >
                Contribute now
                <ArrowRight size={16} />
              </Link>

            </section>

          </aside>

        </div>

      </div>

    </main>
  )
}
