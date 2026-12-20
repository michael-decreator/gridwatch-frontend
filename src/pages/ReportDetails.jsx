
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Zap,
  ZapOff,
  Activity,
  Clock3,
  CalendarDays,
  UserRound,
  Users,
  ShieldCheck,
  ShieldAlert,
  FileText,
  Hash,
  Info,
  AlertCircle,
  LoaderCircle,
  RefreshCw,
  ClipboardList,
  CheckCircle2,
  ThumbsUp
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import api from '../services/api'

const statusStyles = {
  'Power On': {
    title: 'Power available',
    description: 'Electricity supply is reported to be available.',
    icon: Zap,
    color: 'text-green-700',
    background: 'bg-green-50',
    border: 'border-green-200'
  },

  'Outage': {
    title: 'Power outage',
    description: 'Electricity supply is reported to be unavailable.',
    icon: ZapOff,
    color: 'text-red-700',
    background: 'bg-red-50',
    border: 'border-red-200'
  },

  'Low Voltage': {
    title: 'Low voltage',
    description: 'Electricity supply is reported to be unstable.',
    icon: Activity,
    color: 'text-amber-700',
    background: 'bg-amber-50',
    border: 'border-amber-200'
  }
}

const fallbackStatus = {
  title: 'Electricity update',
  description: 'Community-reported electricity conditions.',
  icon: Info,
  color: 'text-slate-600',
  background: 'bg-slate-50',
  border: 'border-slate-200'
}

// Format report date
function formatDate(value) {
  if (!value) return 'Unavailable'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Unavailable'
  }

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Africa/Accra'
  })
}

// Format report time
function formatTime(value) {
  if (!value) return 'Unavailable'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Unavailable'
  }

  return date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Africa/Accra'
  })
}

// Reusable report information field
function DetailItem({ icon: Icon, label, children }) {
  return (
    <div className="flex items-start gap-3">

      <div className="shrink-0 rounded-md bg-paper p-2.5">
        <Icon size={19} className="text-brand-700" />
      </div>

      <div className="min-w-0">

        <p className="text-xs text-slate-500">
          {label}
        </p>

        <div className="mt-1 break-words text-sm font-semibold text-brand-900">
          {children}
        </div>

      </div>

    </div>
  )
}

// Community confirmation component
function CommunityConfirmations({
  report,
  user,
  isAuthenticated,
  onCountChange
}) {
  const [confirmationStatus, setConfirmationStatus] = useState(null)
  const [checking, setChecking] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const isOwner =
    Boolean(user?.id) &&
    String(user.id) === String(report.user_id)

  const confirmationCount =
    Number(report.confirmation_count) || 0

  // Retrieve the current user's confirmation status
  useEffect(() => {
    const controller = new AbortController()

    setConfirmationStatus(null)
    setError('')
    setSuccess('')

    if (!isAuthenticated || !user?.id) {
      setChecking(false)
      return
    }

    async function loadConfirmationStatus() {
      setChecking(true)

      try {
        const response = await api.get(
          `/outages/${report.id}/confirmation-status`,
          { signal: controller.signal }
        )

        if (controller.signal.aborted) return

        setConfirmationStatus(response.data)

        onCountChange(
          Number(response.data.confirmation_count) || 0
        )

      } catch (err) {
        if (controller.signal.aborted) return

        setError(
          err.response?.data?.message ||
          'Unable to check your confirmation status.'
        )

      } finally {
        if (!controller.signal.aborted) {
          setChecking(false)
        }
      }
    }

    loadConfirmationStatus()

    return () => controller.abort()

  }, [
    report.id,
    user?.id,
    isAuthenticated,
    refreshKey,
    onCountChange
  ])

  // Submit a new confirmation
  async function handleConfirm() {
    if (
      submitting ||
      checking ||
      !isAuthenticated ||
      isOwner ||
      !confirmationStatus?.can_confirm
    ) {
      return
    }

    setSubmitting(true)
    setError('')
    setSuccess('')

    try {
      await api.post(`/outages/${report.id}/confirm`)

      // Prevent another submission immediately
      setConfirmationStatus(previous => ({
        ...previous,
        has_confirmed: true,
        can_confirm: false
      }))

      setSuccess('Your confirmation has been recorded.')

      // Retrieve the authoritative count from the database
      try {
        const response = await api.get(
          `/outages/${report.id}/confirmation-status`
        )

        setConfirmationStatus(response.data)

        onCountChange(
          Number(response.data.confirmation_count) || 0
        )

      } catch {
        setError(
          'Your confirmation was submitted, but the latest count could not be retrieved. Please refresh.'
        )
      }

    } catch (err) {

      // Handle duplicate confirmations
      if (err.response?.status === 409) {
        setConfirmationStatus(previous => ({
          ...previous,
          has_confirmed: true,
          can_confirm: false
        }))

        setSuccess('You have already confirmed this report.')

        try {
          const response = await api.get(
            `/outages/${report.id}/confirmation-status`
          )

          setConfirmationStatus(response.data)

          onCountChange(
            Number(response.data.confirmation_count) || 0
          )

        } catch {
          setError(
            'Unable to retrieve the latest confirmation count. Please refresh.'
          )
        }

      } else {
        setError(
          err.response?.data?.message ||
          'Unable to confirm this report. Please try again.'
        )
      }

    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5">

      <h2 className="flex items-center gap-2 font-bold text-brand-900">
        <Users size={20} />
        Community confirmations
      </h2>

      {/* Confirmation count */}
      <div className="mt-5 rounded-md bg-paper p-5 text-center">

        <p
          aria-live="polite"
          className="font-display text-4xl font-extrabold text-brand-700"
        >
          {confirmationCount}
        </p>

        <p className="mt-2 text-xs text-slate-500">
          {confirmationCount === 1
            ? 'Community confirmation'
            : 'Community confirmations'}
        </p>

      </div>

      <p className="mt-4 text-xs leading-relaxed text-slate-500">
        Community confirmations help indicate whether
        other users have observed similar electricity
        conditions in the reported area.
      </p>

      {/* Guest user */}
      {!isAuthenticated ? (

        <Link
          to="/login"
          state={{
            from: {
              pathname: `/outages/${report.id}`
            }
          }}
          className="mt-4 flex items-center justify-center gap-2 rounded-md bg-brand-700 px-4 py-3 text-sm font-bold text-white hover:bg-brand-800"
        >
          Sign in to participate
          <ArrowRight size={16} />
        </Link>

      ) : isOwner ? (

        /* Report owner */
        <div className="mt-4 flex items-start gap-2 rounded-md bg-slate-100 p-3">

          <Info
            size={17}
            className="shrink-0 text-slate-500"
          />

          <p className="text-xs leading-relaxed text-slate-600">
            You cannot confirm your own report.
            Other community members can confirm it.
          </p>

        </div>

      ) : checking ? (

        /* Checking confirmation status */
        <div className="mt-4 flex items-center justify-center gap-2 rounded-md bg-paper p-3 text-xs text-slate-500">

          <LoaderCircle
            size={17}
            className="animate-spin"
          />

          Checking confirmation status...

        </div>

      ) : confirmationStatus?.has_confirmed ? (

        /* Already confirmed */
        <div className="mt-4">

          <button
            type="button"
            disabled
            className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm font-bold text-green-700"
          >
            <CheckCircle2 size={19} />
            Report confirmed
          </button>

          <p className="mt-3 text-center text-xs leading-relaxed text-slate-500">
            You have already confirmed this electricity update.
          </p>

        </div>

      ) : confirmationStatus?.can_confirm ? (

        /* Eligible user */
        <div className="mt-5">

          <p className="mb-3 text-xs font-semibold leading-relaxed text-brand-900">
            Have you personally observed the same
            electricity conditions described in this report?
          </p>

          <button
            type="button"
            disabled={submitting}
            onClick={handleConfirm}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-brand-700 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
                Confirming...
              </>
            ) : (
              <>
                <ThumbsUp size={18} />
                Confirm this report
              </>
            )}
          </button>

          <p className="mt-3 text-center text-xs leading-relaxed text-slate-500">
            Only confirm reports that accurately reflect
            conditions you have observed.
          </p>

        </div>

      ) : (

        <p className="mt-4 rounded-md bg-paper p-3 text-xs text-slate-500">
          Confirmation is currently unavailable.
        </p>

      )}

      {/* Success message */}
      {success && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2 rounded-md border border-green-200 bg-green-50 p-3"
        >

          <CheckCircle2
            size={17}
            className="shrink-0 text-green-700"
          />

          <p className="text-xs font-medium leading-relaxed text-green-700">
            {success}
          </p>

        </div>
      )}

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="mt-4 rounded-md border border-red-200 bg-red-50 p-3"
        >

          <div className="flex items-start gap-2">

            <AlertCircle
              size={17}
              className="shrink-0 text-red-600"
            />

            <p className="text-xs leading-relaxed text-red-700">
              {error}
            </p>

          </div>

          <button
            type="button"
            disabled={checking || submitting}
            onClick={() => setRefreshKey(value => value + 1)}
            className="mt-3 flex items-center gap-2 text-xs font-bold text-red-700 hover:underline disabled:opacity-50"
          >
            <RefreshCw size={13} />
            Refresh confirmation status
          </button>

        </div>
      )}

    </section>
  )
}

function ReportDetails() {
  const { id } = useParams()

  // Remount when navigating between different reports
  return <ReportDetailsContent key={id} id={id} />
}

function ReportDetailsContent({ id }) {
  const { user, isAuthenticated } = useAuth()

  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  // Keep the callback stable for the confirmation component
  const [updateConfirmationCount] = useState(() => count => {
    setReport(previous => {
      if (!previous) return previous

      return {
        ...previous,
        confirmation_count: count
      }
    })
  })

  // Retrieve the individual report
  useEffect(() => {
    const controller = new AbortController()

    async function loadReport() {
      setLoading(true)
      setError('')
      setNotFound(false)
      setReport(null)

      const numericId = Number(id)

      if (
        !/^\d+$/.test(id || '') ||
        !Number.isSafeInteger(numericId) ||
        numericId < 1 ||
        numericId > 2147483647
      ) {
        setNotFound(true)
        setLoading(false)
        return
      }

      try {
        const response = await api.get(
          `/outages/${id}`,
          { signal: controller.signal }
        )

        const data =
          response.data.report || response.data

        if (!data?.id) {
          throw new Error('Invalid report response')
        }

        if (!controller.signal.aborted) {
          setReport(data)
        }

      } catch (err) {
        if (controller.signal.aborted) return

        if (err.response?.status === 404) {
          setNotFound(true)
        } else {
          setError(
            err.response?.data?.message ||
            'Unable to load this electricity report.'
          )
        }

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadReport()

    return () => controller.abort()

  }, [id, refreshKey])

  // Loading state
  if (loading) {
    return (
      <section className="flex min-h-[65vh] items-center justify-center bg-paper px-5">

        <div role="status" className="text-center">

          <LoaderCircle
            size={42}
            className="mx-auto animate-spin text-brand-600"
          />

          <h1 className="mt-5 text-xl font-bold text-brand-900">
            Loading electricity report
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Retrieving report information...
          </p>

        </div>

      </section>
    )
  }

  // Report not found
  if (notFound) {
    return (
      <section className="flex min-h-[65vh] items-center justify-center bg-paper px-5 py-12">

        <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-9 text-center">

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brand-50">

            <ClipboardList
              size={36}
              className="text-brand-700"
            />

          </div>

          <h1 className="mt-6 text-3xl font-extrabold text-brand-900">
            Report not found
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            This electricity report does not exist
            or is no longer publicly available.
          </p>

          <Link
            to="/outages"
            className="mt-7 inline-flex items-center gap-2 rounded-md bg-brand-700 px-5 py-3 text-sm font-bold text-white hover:bg-brand-800"
          >
            <ArrowLeft size={17} />
            Back to community reports
          </Link>

        </div>

      </section>
    )
  }

  // Error state
  if (error || !report) {
    return (
      <section className="flex min-h-[65vh] items-center justify-center bg-paper px-5 py-12">

        <div
          role="alert"
          className="w-full max-w-lg rounded-lg border border-red-200 bg-white p-9 text-center"
        >

          <AlertCircle
            size={45}
            className="mx-auto text-red-600"
          />

          <h1 className="mt-5 text-2xl font-extrabold text-brand-900">
            Unable to load report
          </h1>

          <p className="mt-3 text-sm text-slate-500">
            {error || 'Report information is unavailable.'}
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-3">

            <button
              type="button"
              onClick={() => setRefreshKey(value => value + 1)}
              className="inline-flex items-center gap-2 rounded-md bg-brand-700 px-5 py-3 text-sm font-bold text-white"
            >
              <RefreshCw size={17} />
              Try again
            </button>

            <Link
              to="/outages"
              className="rounded-md border border-slate-300 px-5 py-3 text-sm font-bold text-brand-700"
            >
              Back to reports
            </Link>

          </div>

        </div>

      </section>
    )
  }

  const status =
    statusStyles[report.status] || fallbackStatus

  const StatusIcon = status.icon

  const isVerified =
    report.is_verified === true

  const isOwner =
    Boolean(user?.id) &&
    String(user.id) === String(report.user_id)

  const confirmationCount =
    Number(report.confirmation_count) || 0

  const reportReference =
    `GW-${String(report.id).padStart(6, '0')}`

  const reporterName =
    report.full_name ||
    report.reporter_name ||
    'Community member'

  return (
    <div className="min-h-screen bg-paper">

      {/* Page header */}
      <section className="relative overflow-hidden bg-brand-800 text-white">

        <div className="pointer-events-none absolute -right-16 -top-24 h-96 w-96 rounded-full border-[45px] border-white/5" />

        <div className="relative mx-auto max-w-7xl px-5 py-12 lg:px-8">

          <Link
            to="/outages"
            className="inline-flex items-center gap-2 text-sm font-medium text-white/70 hover:text-white"
          >
            <ArrowLeft size={17} />
            Back to community reports
          </Link>

          <p className="mt-7 text-xs font-bold uppercase tracking-[0.18em] text-gold">
            GridWatch-GH / Report details
          </p>

          <h1 className="mt-4 break-words text-3xl font-extrabold tracking-tight sm:text-5xl">
            Electricity update — {report.area}
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-5 text-sm text-white/70">

            <span className="inline-flex items-center gap-2">
              <MapPin size={17} />
              {report.area}, Ghana
            </span>

            <span className="inline-flex items-center gap-2">
              <Hash size={17} />
              {reportReference}
            </span>

          </div>

        </div>

      </section>

      <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8">

        <div className="grid items-start gap-7 lg:grid-cols-[1fr_340px]">

          {/* Main report information */}
          <div className="space-y-6">

            <section className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">

              <div className="flex flex-wrap items-center justify-between gap-3">

                <p className="text-xs font-bold uppercase tracking-widest text-brand-500">
                  Reported electricity condition
                </p>

                <button
                  type="button"
                  onClick={() => setRefreshKey(value => value + 1)}
                  className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-xs font-semibold text-brand-700 hover:bg-brand-50"
                >
                  <RefreshCw size={14} />
                  Refresh
                </button>

              </div>

              {/* Electricity status */}
              <div className={`mt-6 rounded-lg border p-5 ${status.background} ${status.border}`}>

                <div className="flex items-center gap-4">

                  <div className="rounded-lg bg-white p-4">

                    <StatusIcon
                      size={36}
                      className={status.color}
                    />

                  </div>

                  <div>

                    <h2 className={`text-xl font-extrabold sm:text-2xl ${status.color}`}>
                      {status.title}
                    </h2>

                    <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                      {status.description}
                    </p>

                  </div>

                </div>

              </div>

              {/* Report details */}
              <div className="mt-8 grid gap-6 sm:grid-cols-2">

                <DetailItem icon={MapPin} label="Community">
                  {report.area}
                </DetailItem>

                <DetailItem icon={Clock3} label="Estimated duration">
                  {report.status === 'Power On'
                    ? 'Not applicable'
                    : report.estimated_duration || 'Unknown'}
                </DetailItem>

                <DetailItem icon={CalendarDays} label="Date reported">
                  {formatDate(report.created_at)}
                </DetailItem>

                <DetailItem icon={Clock3} label="Time reported (GMT)">
                  {formatTime(report.created_at)}
                </DetailItem>

                <DetailItem icon={Hash} label="Report reference">
                  {reportReference}
                </DetailItem>

                <DetailItem icon={Users} label="Community confirmations">
                  {confirmationCount}
                </DetailItem>

              </div>

              {/* Verification status */}
              <div className="mt-8 border-t border-slate-200 pt-6">

                <p className="mb-3 text-xs font-semibold text-slate-500">
                  Verification status
                </p>

                {isVerified ? (

                  <div className="flex items-start gap-3 rounded-md border border-green-200 bg-green-50 p-4">

                    <ShieldCheck
                      size={23}
                      className="shrink-0 text-green-700"
                    />

                    <div>

                      <p className="text-sm font-bold text-green-700">
                        Administrator verified
                      </p>

                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        This report has been marked as verified
                        by a GridWatch-GH administrator.
                      </p>

                    </div>

                  </div>

                ) : (

                  <div className="flex items-start gap-3 rounded-md border border-amber-200 bg-amber-50 p-4">

                    <ShieldAlert
                      size={23}
                      className="shrink-0 text-amber-700"
                    />

                    <div>

                      <p className="text-sm font-bold text-amber-700">
                        Unverified community report
                      </p>

                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        This report has not been verified
                        by an administrator.
                      </p>

                    </div>

                  </div>

                )}

              </div>

            </section>

            {/* Additional information */}
            <section className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">

              <div className="flex items-center gap-3">

                <div className="rounded-md bg-brand-50 p-2.5">
                  <FileText
                    size={22}
                    className="text-brand-700"
                  />
                </div>

                <h2 className="text-lg font-extrabold text-brand-900">
                  Additional information
                </h2>

              </div>

              <div className="mt-5 rounded-md bg-paper p-5">

                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
                  {report.notes?.trim() ||
                    'No additional information was provided.'}
                </p>

              </div>

            </section>

            {/* Information disclaimer */}
            <section className="flex items-start gap-3 rounded-lg border border-brand-100 bg-brand-50 p-5">

              <Info
                size={22}
                className="shrink-0 text-brand-700"
              />

              <div>

                <h2 className="text-sm font-bold text-brand-900">
                  About this report
                </h2>

                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  GridWatch-GH provides community-reported
                  electricity information. Reports describe
                  conditions at the time of submission and
                  may not reflect current electricity supply
                  or official electricity provider information.
                </p>

              </div>

            </section>

          </div>

          {/* Sidebar */}
          <aside className="space-y-5">

            {/* Reporter information */}
            <section className="rounded-lg border border-slate-200 bg-white p-5">

              <h2 className="flex items-center gap-2 font-bold text-brand-900">
                <UserRound size={20} />
                Reported by
              </h2>

              <div className="mt-5 flex items-center gap-3">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-100 text-lg font-bold text-brand-700">

                  {reporterName.charAt(0).toUpperCase()}

                </div>

                <div className="min-w-0">

                  <p className="break-words text-sm font-bold text-brand-900">
                    {reporterName}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Registered contributor
                  </p>

                </div>

              </div>

              {isOwner && (

                <div className="mt-4 rounded-md bg-brand-50 p-3 text-xs font-semibold text-brand-700">
                  You submitted this report.
                </div>

              )}

            </section>

            {/* Functional community confirmations */}
            <CommunityConfirmations
              key={`${report.id}-${user?.id || 'guest'}`}
              report={report}
              user={user}
              isAuthenticated={isAuthenticated}
              onCountChange={updateConfirmationCount}
            />

            {/* Submit another report */}
            <section className="rounded-lg bg-brand-800 p-6 text-white">

              <Zap size={26} className="text-gold" />

              <h2 className="mt-4 text-lg font-extrabold">
                What is happening in your area?
              </h2>

              <p className="mt-3 text-xs leading-relaxed text-white/70">
                Share an accurate electricity update
                and help keep your community informed.
              </p>

              <Link
                to="/report"
                className="mt-5 flex items-center justify-center gap-2 rounded-md bg-gold px-4 py-3 text-sm font-bold text-brand-900 hover:opacity-90"
              >
                Submit a report
                <ArrowRight size={17} />
              </Link>

            </section>

          </aside>

        </div>

      </main>

    </div>
  )
}

export default ReportDetails
