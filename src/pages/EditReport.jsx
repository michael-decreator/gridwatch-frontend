
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import {
  ArrowLeft,
  ArrowRight,
  Zap,
  ZapOff,
  Activity,
  MapPin,
  Clock3,
  FileText,
  Save,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  LoaderCircle,
  ShieldCheck,
  ShieldAlert,
  Users,
  ClipboardList,
  RefreshCw,
  Hash,
  Info
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import api from '../services/api'

const statusOptions = [
  {
    value: 'Power On',
    title: 'Power available',
    description: 'Electricity supply is available.',
    icon: Zap,
    color: 'text-green-700',
    background: 'bg-green-50',
    border: 'border-green-500'
  },
  {
    value: 'Outage',
    title: 'Power outage',
    description: 'Electricity supply is unavailable.',
    icon: ZapOff,
    color: 'text-red-700',
    background: 'bg-red-50',
    border: 'border-red-500'
  },
  {
    value: 'Low Voltage',
    title: 'Low voltage',
    description: 'Electricity supply is unstable.',
    icon: Activity,
    color: 'text-amber-700',
    background: 'bg-amber-50',
    border: 'border-amber-500'
  }
]

const durationOptions = [
  'Unknown',
  'Less than 1 hour',
  '1–2 hours',
  '2–4 hours',
  '4–8 hours',
  '8–12 hours',
  '12–24 hours',
  'More than 24 hours'
]

function createForm(report) {
  return {
    area: report.area || '',
    status: report.status || '',
    estimated_duration:
      report.status === 'Power On'
        ? 'Not applicable'
        : report.estimated_duration || 'Unknown',
    notes: report.notes || ''
  }
}

// Reusable page message
function PageMessage({
  icon: Icon,
  title,
  description,
  children
}) {
  return (
    <section className="flex min-h-[65vh] items-center justify-center bg-paper px-5 py-12">

      <div className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-9 text-center">

        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brand-50">

          <Icon
            size={36}
            className="text-brand-700"
          />

        </div>

        <h1 className="mt-6 text-2xl font-extrabold text-brand-900">
          {title}
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-slate-500">
          {description}
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {children}
        </div>

      </div>

    </section>
  )
}

function BackToReports() {
  return (
    <Link
      to="/my-reports"
      className="inline-flex items-center gap-2 rounded-md bg-brand-700 px-5 py-3 text-sm font-bold text-white hover:bg-brand-800"
    >
      <ArrowLeft size={17} />
      Back to My Reports
    </Link>
  )
}

function EditReport() {
  const { id } = useParams()
  const { user } = useAuth()

  return (
    <EditReportContent
      key={`${id}-${user?.id || 'guest'}`}
      id={id}
      user={user}
    />
  )
}

function EditReportContent({ id, user }) {
  const [report, setReport] = useState(null)
  const [originalForm, setOriginalForm] = useState(null)
  const [form, setForm] = useState(null)

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [formError, setFormError] = useState('')

  const [notFound, setNotFound] = useState(false)
  const [forbidden, setForbidden] = useState(false)

  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  const savingRef = useRef(false)

  // Retrieve the original report
  useEffect(() => {
    const controller = new AbortController()

    async function loadReport() {
      setLoading(true)
      setLoadError('')
      setFormError('')
      setNotFound(false)
      setForbidden(false)
      setReport(null)
      setForm(null)
      setOriginalForm(null)
      setSaved(false)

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

        if (controller.signal.aborted) return

        if (!data?.id) {
          throw new Error('Invalid report response')
        }

        // Only the report owner may edit it
        if (
          !user?.id ||
          String(data.user_id) !== String(user.id)
        ) {
          setForbidden(true)
          return
        }

        const initialForm = createForm(data)

        setReport(data)
        setForm(initialForm)
        setOriginalForm({ ...initialForm })

      } catch (err) {
        if (controller.signal.aborted) return

        if (err.response?.status === 404) {
          setNotFound(true)
        } else {
          setLoadError(
            err.response?.data?.message ||
            'Unable to retrieve this report.'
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

  }, [id, user?.id, refreshKey])

  // Determine whether anything has changed
  const hasChanges = Boolean(
    form &&
    originalForm &&
    (
      form.area.trim() !== originalForm.area.trim() ||
      form.status !== originalForm.status ||
      form.estimated_duration !== originalForm.estimated_duration ||
      form.notes.trim() !== originalForm.notes.trim()
    )
  )

  // Warn before refreshing or closing with unsaved changes
  useEffect(() => {
    if (!hasChanges || saved) return

    function handleBeforeUnload(event) {
      event.preventDefault()
      event.returnValue = ''
    }

    window.addEventListener(
      'beforeunload',
      handleBeforeUnload
    )

    return () => {
      window.removeEventListener(
        'beforeunload',
        handleBeforeUnload
      )
    }
  }, [hasChanges, saved])

  // Update form fields
  function handleChange(event) {
    const { name, value } = event.target

    setForm(previous => ({
      ...previous,
      [name]: value
    }))

    setFormError('')
  }

  // Update electricity condition
  function selectStatus(status) {
    setForm(previous => ({
      ...previous,
      status,
      estimated_duration:
        status === 'Power On'
          ? 'Not applicable'
          : previous.estimated_duration === 'Not applicable'
            ? 'Unknown'
            : previous.estimated_duration
    }))

    setFormError('')
  }

  // Restore the original report values
  function resetForm() {
    if (!originalForm || saving) return

    setForm({ ...originalForm })
    setFormError('')
  }

  // Confirm navigation when changes have not been saved
  function handleCancel(event) {
    if (saving) {
      event.preventDefault()
      return
    }

    if (
      hasChanges &&
      !window.confirm(
        'You have unsaved changes. Leave without saving?'
      )
    ) {
      event.preventDefault()
    }
  }

  // Save updated report
  async function handleSubmit(event) {
    event.preventDefault()

    if (
      savingRef.current ||
      !form ||
      !report ||
      !hasChanges
    ) {
      return
    }

    setFormError('')

    if (
      !user?.id ||
      String(report.user_id) !== String(user.id)
    ) {
      setFormError(
        'You do not have permission to edit this report.'
      )
      return
    }

    if (!form.area.trim()) {
      setFormError(
        'Please enter a community or neighbourhood.'
      )
      return
    }

    if (form.area.trim().length > 150) {
      setFormError(
        'Community name must not exceed 150 characters.'
      )
      return
    }

    if (
      !statusOptions.some(
        option => option.value === form.status
      )
    ) {
      setFormError(
        'Please select a valid electricity condition.'
      )
      return
    }

    if (form.notes.trim().length > 1000) {
      setFormError(
        'Additional information must not exceed 1000 characters.'
      )
      return
    }

    if (
      form.status !== 'Power On' &&
      !form.estimated_duration.trim()
    ) {
      setFormError(
        'Please select an estimated duration.'
      )
      return
    }

    savingRef.current = true
    setSaving(true)

    try {
      const payload = {
        area: form.area.trim(),
        status: form.status,
        estimated_duration:
          form.status === 'Power On'
            ? 'Not applicable'
            : form.estimated_duration,
        notes: form.notes.trim()
      }

      const response = await api.put(
        `/outages/${id}`,
        payload
      )

      const updatedReport = {
        ...report,
        ...payload,
        ...response.data.report,
        is_verified: false,
        confirmation_count: 0
      }

      const updatedForm = createForm(updatedReport)

      setReport(updatedReport)
      setForm(updatedForm)
      setOriginalForm({ ...updatedForm })
      setSaved(true)

    } catch (err) {

      setFormError(
        err.response?.data?.message ||
        'Unable to save your changes. Please try again.'
      )

    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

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
            Loading your report
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Retrieving existing electricity information...
          </p>

        </div>

      </section>
    )
  }

  // Report not found
  if (notFound) {
    return (
      <PageMessage
        icon={ClipboardList}
        title="Report not found"
        description="This report does not exist or has been removed."
      >
        <BackToReports />
      </PageMessage>
    )
  }

  // Ownership protection
  if (forbidden) {
    return (
      <PageMessage
        icon={ShieldAlert}
        title="Access denied"
        description="You can only edit electricity reports that you personally submitted."
      >
        <BackToReports />
      </PageMessage>
    )
  }

  // Error loading report
  if (loadError || !report || !form) {
    return (
      <PageMessage
        icon={AlertCircle}
        title="Unable to load report"
        description={
          loadError ||
          'Report information is unavailable.'
        }
      >

        <button
          type="button"
          onClick={() => setRefreshKey(value => value + 1)}
          className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-5 py-3 text-sm font-bold text-brand-700"
        >
          <RefreshCw size={17} />
          Try again
        </button>

        <BackToReports />

      </PageMessage>
    )
  }

  // Successful update
  if (saved) {
    return (
      <section className="flex min-h-[70vh] items-center justify-center bg-paper px-5 py-12">

        <div className="w-full max-w-xl rounded-lg border border-slate-200 bg-white p-9 text-center">

          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-green-50">

            <CheckCircle2
              size={48}
              className="text-green-700"
            />

          </div>

          <h1 className="mt-6 text-3xl font-extrabold text-brand-900">
            Report updated successfully
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-slate-600">

            Your electricity report for{' '}
            <strong>{report.area}</strong>{' '}
            has been updated.

          </p>

          <div className="mt-6 rounded-md bg-paper p-5 text-left">

            <p className="text-xs text-slate-500">
              Updated electricity status
            </p>

            <p className="mt-1 font-bold text-brand-900">
              {report.status}
            </p>

            <p className="mt-4 text-xs text-slate-500">
              Community confirmations
            </p>

            <p className="mt-1 font-bold text-brand-900">
              0
            </p>

            <p className="mt-4 text-xs text-slate-500">
              Verification status
            </p>

            <p className="mt-1 font-bold text-amber-700">
              Unverified
            </p>

          </div>

          <div className="mt-7 flex flex-wrap justify-center gap-3">

            <BackToReports />

            <Link
              to={`/outages/${report.id}`}
              className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-5 py-3 text-sm font-bold text-brand-700 hover:bg-brand-50"
            >
              View updated report
              <ArrowRight size={17} />
            </Link>

          </div>

        </div>

      </section>
    )
  }

  const reportReference =
    `GW-${String(report.id).padStart(6, '0')}`

  // Preserve older duration values when editing
  const availableDurations = [
    ...new Set([
      ...durationOptions,
      ...(
        form.estimated_duration &&
        form.estimated_duration !== 'Not applicable'
          ? [form.estimated_duration]
          : []
      )
    ])
  ]

  return (
    <div className="min-h-screen bg-paper">

      {/* Page header */}
      <section className="relative overflow-hidden bg-brand-800 text-white">

        <div className="pointer-events-none absolute -right-20 -top-24 h-96 w-96 rounded-full border-[45px] border-white/5" />

        <div className="relative mx-auto max-w-7xl px-5 py-12 lg:px-8">

          <Link
            to="/my-reports"
            onClick={handleCancel}
            className="inline-flex items-center gap-2 text-sm font-medium text-white/70 hover:text-white"
          >
            <ArrowLeft size={17} />
            Back to My Reports
          </Link>

          <p className="mt-7 text-xs font-bold uppercase tracking-[0.18em] text-gold">
            GridWatch GH / Report management
          </p>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Edit electricity report
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/70">

            Update the electricity information
            you previously submitted for {report.area}.

          </p>

          <div className="mt-5 flex items-center gap-2 text-sm text-gold">
            <Hash size={17} />
            {reportReference}
          </div>

        </div>

      </section>

      <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8">

        <div className="grid items-start gap-7 lg:grid-cols-[1fr_340px]">

          {/* Edit form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-6"
          >

            <fieldset
              disabled={saving}
              className="space-y-6 disabled:opacity-70"
            >

              {/* Community information */}
              <section className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">

                <div className="flex items-center gap-3">

                  <div className="rounded-md bg-brand-50 p-3">
                    <MapPin
                      size={23}
                      className="text-brand-700"
                    />
                  </div>

                  <div>

                    <h2 className="text-lg font-extrabold text-brand-900">
                      1. Community information
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                      Where are these electricity conditions occurring?
                    </p>

                  </div>

                </div>

                <label
                  htmlFor="area"
                  className="mt-6 block text-sm font-semibold text-brand-900"
                >
                  Community or neighbourhood
                </label>

                <input
                  id="area"
                  name="area"
                  type="text"
                  required
                  maxLength={150}
                  value={form.area}
                  onChange={handleChange}
                  placeholder="Enter community name"
                  className="mt-2 w-full rounded-md border border-slate-300 px-4 py-3 text-sm outline-none focus:border-brand-600"
                />

              </section>

              {/* Electricity status */}
              <section className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">

                <div className="flex items-center gap-3">

                  <div className="rounded-md bg-brand-50 p-3">
                    <Zap
                      size={23}
                      className="text-brand-700"
                    />
                  </div>

                  <div>

                    <h2 className="text-lg font-extrabold text-brand-900">
                      2. Electricity condition
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                      Select the updated electricity status.
                    </p>

                  </div>

                </div>

                <div className="mt-6 space-y-3">

                  {statusOptions.map(option => {
                    const Icon = option.icon

                    const selected =
                      form.status === option.value

                    return (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => selectStatus(option.value)}
                        className={`flex w-full items-center gap-4 rounded-lg border-2 p-4 text-left transition ${
                          selected
                            ? `${option.background} ${option.border}`
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >

                        <div className={`rounded-md p-3 ${option.background}`}>

                          <Icon
                            size={25}
                            className={option.color}
                          />

                        </div>

                        <div className="flex-1">

                          <p className={`text-sm font-bold ${option.color}`}>
                            {option.title}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {option.description}
                          </p>

                        </div>

                        {selected && (
                          <CheckCircle2
                            size={22}
                            className={option.color}
                          />
                        )}

                      </button>
                    )
                  })}

                </div>

                {form.status !== 'Power On' && (

                  <div className="mt-6">

                    <label
                      htmlFor="estimated_duration"
                      className="flex items-center gap-2 text-sm font-semibold text-brand-900"
                    >
                      <Clock3 size={17} />
                      Estimated duration
                    </label>

                    <select
                      id="estimated_duration"
                      name="estimated_duration"
                      value={form.estimated_duration}
                      onChange={handleChange}
                      required
                      className="mt-2 w-full rounded-md border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700"
                    >

                      {availableDurations.map(duration => (

                        <option
                          key={duration}
                          value={duration}
                        >
                          {duration}
                        </option>

                      ))}

                    </select>

                  </div>

                )}

              </section>

              {/* Additional notes */}
              <section className="rounded-lg border border-slate-200 bg-white p-6 sm:p-8">

                <div className="flex items-center gap-3">

                  <div className="rounded-md bg-brand-50 p-3">

                    <FileText
                      size={23}
                      className="text-brand-700"
                    />

                  </div>

                  <div>

                    <h2 className="text-lg font-extrabold text-brand-900">
                      3. Additional information
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                      Provide any relevant updates.
                    </p>

                  </div>

                </div>

                <label
                  htmlFor="notes"
                  className="mt-6 block text-sm font-semibold text-brand-900"
                >
                  Report notes (optional)
                </label>

                <textarea
                  id="notes"
                  name="notes"
                  rows={5}
                  maxLength={1000}
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Describe the current electricity conditions..."
                  className="mt-2 w-full resize-y rounded-md border border-slate-300 px-4 py-3 text-sm leading-relaxed outline-none focus:border-brand-600"
                />

                <p className="mt-2 text-right text-xs text-slate-500">
                  {form.notes.length}/1000 characters
                </p>

              </section>

            </fieldset>

            {/* Editing warning */}
            <section className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-5">

              <AlertTriangle
                size={24}
                className="shrink-0 text-amber-700"
              />

              <div>

                <h3 className="text-sm font-bold text-amber-800">
                  Important before saving
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-amber-800">

                  Editing this report will reset its
                  administrator verification and remove
                  existing community confirmations.
                  Other users can confirm the updated
                  information again.

                </p>

              </div>

            </section>

            {/* Validation and server errors */}
            {formError && (

              <div
                role="alert"
                className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4"
              >

                <AlertCircle
                  size={20}
                  className="shrink-0 text-red-700"
                />

                <p className="text-sm text-red-700">
                  {formError}
                </p>

              </div>

            )}

            {/* Form actions */}
            <section className="rounded-lg border border-slate-200 bg-white p-5">

              {!hasChanges && (

                <p className="mb-4 flex items-center gap-2 text-xs text-slate-500">

                  <Info size={16} />

                  Make a change to enable the save button.

                </p>

              )}

              <div className="flex flex-wrap items-center gap-3">

                <button
                  type="submit"
                  disabled={saving || !hasChanges}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-brand-700 px-6 py-3.5 text-sm font-bold text-white hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50"
                >

                  {saving ? (

                    <>
                      <LoaderCircle
                        size={18}
                        className="animate-spin"
                      />
                      Saving changes...
                    </>

                  ) : (

                    <>
                      <Save size={18} />
                      Save changes
                    </>

                  )}

                </button>

                <button
                  type="button"
                  disabled={saving || !hasChanges}
                  onClick={resetForm}
                  className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-4 py-3.5 text-sm font-semibold text-brand-700 hover:bg-brand-50 disabled:opacity-50"
                >
                  <RefreshCw size={16} />
                  Reset
                </button>

                <Link
                  to="/my-reports"
                  onClick={handleCancel}
                  aria-disabled={saving}
                  className="px-3 py-3 text-sm font-semibold text-slate-600 hover:text-brand-700"
                >
                  Cancel
                </Link>

              </div>

            </section>

          </form>

          {/* Sidebar */}
          <aside className="space-y-5">

            {/* Existing report information */}
            <section className="rounded-lg border border-slate-200 bg-white p-5">

              <h2 className="font-bold text-brand-900">
                Original report
              </h2>

              <div className="mt-5 space-y-4">

                <div>

                  <p className="text-xs text-slate-500">
                    Community
                  </p>

                  <p className="mt-1 text-sm font-bold text-brand-900">
                    {report.area}
                  </p>

                </div>

                <div>

                  <p className="text-xs text-slate-500">
                    Electricity status
                  </p>

                  <p className="mt-1 text-sm font-bold text-brand-900">
                    {report.status}
                  </p>

                </div>

                <div className="flex items-center gap-2 text-sm">

                  <Users
                    size={17}
                    className="text-brand-700"
                  />

                  <span className="text-slate-600">
                    {Number(report.confirmation_count) || 0}
                    {' '}confirmations
                  </span>

                </div>

                <div>

                  {report.is_verified ? (

                    <span className="inline-flex items-center gap-2 text-xs font-bold text-green-700">

                      <ShieldCheck size={17} />
                      Administrator verified

                    </span>

                  ) : (

                    <span className="inline-flex items-center gap-2 text-xs font-bold text-amber-700">

                      <ShieldAlert size={17} />
                      Unverified report

                    </span>

                  )}

                </div>

              </div>

            </section>

            {/* Updated report summary */}
            <section className="rounded-lg border border-slate-200 bg-white p-5">

              <h2 className="font-bold text-brand-900">
                Updated report summary
              </h2>

              <div className="mt-5 space-y-4">

                <div className="rounded-md bg-paper p-3">

                  <p className="text-xs text-slate-500">
                    Community
                  </p>

                  <p className="mt-1 break-words text-sm font-bold text-brand-900">
                    {form.area.trim() || 'Not specified'}
                  </p>

                </div>

                <div className="rounded-md bg-paper p-3">

                  <p className="text-xs text-slate-500">
                    Electricity status
                  </p>

                  <p className="mt-1 text-sm font-bold text-brand-900">
                    {form.status}
                  </p>

                </div>

                <div className="rounded-md bg-paper p-3">

                  <p className="text-xs text-slate-500">
                    Estimated duration
                  </p>

                  <p className="mt-1 text-sm font-bold text-brand-900">

                    {form.status === 'Power On'
                      ? 'Not applicable'
                      : form.estimated_duration}

                  </p>

                </div>

                <div className={`rounded-md p-3 text-xs font-semibold ${
                  hasChanges
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-brand-50 text-brand-700'
                }`}>

                  {hasChanges
                    ? 'You have unsaved changes.'
                    : 'No changes made.'}

                </div>

              </div>

            </section>

            {/* Reporting guidance */}
            <section className="rounded-lg bg-brand-800 p-6 text-white">

              <Info
                size={25}
                className="text-gold"
              />

              <h2 className="mt-4 font-extrabold">
                Keep your community informed
              </h2>

              <p className="mt-3 text-xs leading-relaxed text-white/70">

                Make sure your updates accurately
                describe electricity conditions.
                Reliable information helps community
                members make informed decisions.

              </p>

            </section>

          </aside>

        </div>

      </main>

    </div>
  )
}

export default EditReport
