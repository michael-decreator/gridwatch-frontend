
import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Zap,
  ZapOff,
  Activity,
  CheckCircle2,
  Circle,
  Clock3,
  FileText,
  Send,
  AlertCircle,
  LoaderCircle,
  ShieldCheck,
  UserRound,
  ClipboardList
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'
import api from '../services/api'

const statusOptions = [
  {
    value: 'Power On',
    title: 'Power On',
    description: 'Electricity is available.',
    icon: Zap,
    color: 'text-green-700',
    background: 'bg-green-50',
    border: 'border-green-600'
  },
  {
    value: 'Outage',
    title: 'Outage',
    description: 'Electricity is unavailable.',
    icon: ZapOff,
    color: 'text-red-700',
    background: 'bg-red-50',
    border: 'border-red-600'
  },
  {
    value: 'Low Voltage',
    title: 'Low Voltage',
    description: 'Electricity supply is unstable.',
    icon: Activity,
    color: 'text-amber-700',
    background: 'bg-amber-50',
    border: 'border-amber-600'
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

const inputStyle =
  'w-full rounded-md border border-slate-300 bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-100'

function Report() {
  const { user } = useAuth()

  const [form, setForm] = useState({
    area: user?.neighborhood || '',
    status: '',
    estimated_duration: 'Unknown',
    notes: ''
  })

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  // Update form fields
  const handleChange = event => {
    const { name, value } = event.target

    setForm(previous => ({
      ...previous,
      [name]: value
    }))

    setError('')
  }

  // Select electricity status
  const selectStatus = status => {
    setForm(previous => ({
      ...previous,
      status,
      estimated_duration: 'Unknown'
    }))

    setError('')
  }

  // Submit report to backend
  const handleSubmit = async event => {
    event.preventDefault()

    if (submitting || success) return

    setError('')

    if (!form.area.trim()) {
      setError('Please enter your community or area.')
      return
    }

    if (form.area.trim().length > 150) {
      setError('The community name is too long.')
      return
    }

    if (!statusOptions.some(option => option.value === form.status)) {
      setError('Please select an electricity status.')
      return
    }

    if (form.notes.length > 1000) {
      setError('Additional notes must not exceed 1000 characters.')
      return
    }

    setSubmitting(true)

    try {
      await api.post('/outages', {
        area: form.area.trim(),
        status: form.status,
        estimated_duration:
          form.status === 'Power On'
            ? 'Not applicable'
            : form.estimated_duration,
        notes: form.notes.trim()
      })

      setSuccess(true)

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to submit your report. Please try again.'
      )

    } finally {
      setSubmitting(false)
    }
  }

  // Reset form for another submission
  const resetForm = () => {
    setForm({
      area: user?.neighborhood || '',
      status: '',
      estimated_duration: 'Unknown',
      notes: ''
    })

    setError('')
    setSuccess(false)
  }

  const selectedStatus = statusOptions.find(
    option => option.value === form.status
  )

  return (
    <div className="min-h-screen bg-paper">

      {/* Page header */}
      <section className="relative overflow-hidden bg-brand-800 text-white">

        <div className="absolute right-0 top-0 h-72 w-72 rounded-full border-[40px] border-white/5" />

        <div className="relative mx-auto max-w-7xl px-5 py-12 lg:px-8">

          <Link
            to="/outages"
            className="inline-flex items-center gap-2 text-sm font-medium text-white/70 hover:text-white"
          >
            <ArrowLeft size={17} />
            Back to community reports
          </Link>

          <p className="mt-7 text-xs font-bold uppercase tracking-[0.18em] text-gold">
            GridWatch GH / Contribute
          </p>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Report electricity conditions
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">
            Share an electricity update from your area
            and help your community stay informed.
          </p>

        </div>

      </section>

      <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8">

        {success ? (

          /* Successful submission */
          <section
            role="status"
            className="mx-auto max-w-2xl rounded-lg border border-slate-200 bg-white p-10 text-center sm:p-14"
          >

            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-brand-50">

              <CheckCircle2
                size={52}
                className="text-brand-600"
              />

            </div>

            <p className="mt-6 text-xs font-bold uppercase tracking-widest text-brand-500">
              Submission successful
            </p>

            <h2 className="mt-3 text-3xl font-extrabold text-brand-900">
              Report submitted!
            </h2>

            <p className="mt-4 text-sm leading-relaxed text-slate-500">
              Your electricity update for{' '}
              <strong>{form.area}</strong>{' '}
              has been submitted successfully.
              Other community members can now view your report.
            </p>

            <div className="mt-7 rounded-md bg-paper p-5 text-left">

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-slate-500">
                  Community
                </span>

                <span className="font-bold text-brand-900">
                  {form.area}
                </span>
              </div>

              <div className="mt-3 flex justify-between gap-3 text-sm">
                <span className="text-slate-500">
                  Electricity status
                </span>

                <span className={`font-bold ${selectedStatus?.color}`}>
                  {form.status}
                </span>
              </div>

              <div className="mt-3 flex justify-between gap-3 text-sm">
                <span className="text-slate-500">
                  Verification
                </span>

                <span className="font-semibold text-brand-700">
                  Community submitted
                </span>
              </div>

            </div>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">

              <Link
                to="/outages"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-brand-700 px-5 py-3 text-sm font-bold text-white hover:bg-brand-800"
              >
                View community reports
                <ArrowRight size={17} />
              </Link>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-md border border-brand-700 px-5 py-3 text-sm font-bold text-brand-700 hover:bg-brand-50"
              >
                Submit another report
              </button>

            </div>

          </section>

        ) : (

          <div className="grid items-start gap-7 lg:grid-cols-[1fr_340px]">

            {/* Main submission form */}
            <form
              onSubmit={handleSubmit}
              className="space-y-8 rounded-lg border border-slate-200 bg-white p-6 sm:p-8"
            >

              {error && (

                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                  <AlertCircle
                    size={21}
                    className="shrink-0"
                  />

                  <p>{error}</p>

                </div>

              )}

              {/* Section 1: Location */}
              <section>

                <div className="mb-5 flex items-center gap-3 border-b border-slate-200 pb-4">

                  <div className="rounded-md bg-brand-50 p-2.5">
                    <MapPin
                      size={22}
                      className="text-brand-700"
                    />
                  </div>

                  <div>

                    <p className="text-xs font-bold text-brand-500">
                      STEP 01
                    </p>

                    <h2 className="font-extrabold text-brand-900">
                      Report location
                    </h2>

                  </div>

                </div>

                <label
                  htmlFor="area"
                  className="mb-2 block text-sm font-semibold text-brand-900"
                >
                  Community or area *
                </label>

                <input
                  id="area"
                  name="area"
                  type="text"
                  value={form.area}
                  onChange={handleChange}
                  placeholder="e.g. Weija, Kasoa, Dansoman"
                  maxLength={150}
                  required
                  disabled={submitting}
                  className={inputStyle}
                />

                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  Enter the community where you observed
                  the electricity conditions. Avoid including
                  your private residential address.
                </p>

              </section>

              {/* Section 2: Electricity status */}
              <section>

                <div className="mb-5 flex items-center gap-3 border-b border-slate-200 pb-4">

                  <div className="rounded-md bg-brand-50 p-2.5">
                    <Zap
                      size={22}
                      className="text-brand-700"
                    />
                  </div>

                  <div>

                    <p className="text-xs font-bold text-brand-500">
                      STEP 02
                    </p>

                    <h2 className="font-extrabold text-brand-900">
                      Electricity status
                    </h2>

                  </div>

                </div>

                <p className="mb-4 text-sm text-slate-500">
                  Select the condition that best describes
                  your current electricity supply.
                </p>

                <div
                  role="group"
                  aria-label="Electricity status"
                  className="grid gap-3 sm:grid-cols-3"
                >

                  {statusOptions.map(option => {
                    const Icon = option.icon
                    const selected = form.status === option.value

                    return (
                      <button
                        key={option.value}
                        type="button"
                        disabled={submitting}
                        aria-pressed={selected}
                        onClick={() => selectStatus(option.value)}
                        className={`rounded-lg border-2 p-4 text-left transition ${
                          selected
                            ? `${option.border} ${option.background}`
                            : 'border-slate-200 bg-white hover:border-slate-400'
                        }`}
                      >

                        <div className="flex items-center justify-between">

                          <Icon
                            size={27}
                            className={option.color}
                          />

                          {selected ? (
                            <CheckCircle2
                              size={19}
                              className={option.color}
                            />
                          ) : (
                            <Circle
                              size={19}
                              className="text-slate-300"
                            />
                          )}

                        </div>

                        <h3 className={`mt-4 text-sm font-bold ${option.color}`}>
                          {option.title}
                        </h3>

                        <p className="mt-2 text-xs leading-relaxed text-slate-500">
                          {option.description}
                        </p>

                      </button>
                    )
                  })}

                </div>

                {/* Estimated duration */}
                {form.status && form.status !== 'Power On' && (

                  <div className="mt-6">

                    <label
                      htmlFor="estimated_duration"
                      className="mb-2 flex items-center gap-2 text-sm font-semibold text-brand-900"
                    >
                      <Clock3 size={17} />
                      Estimated duration
                    </label>

                    <select
                      id="estimated_duration"
                      name="estimated_duration"
                      value={form.estimated_duration}
                      onChange={handleChange}
                      disabled={submitting}
                      className={inputStyle}
                    >

                      {durationOptions.map(duration => (
                        <option
                          key={duration}
                          value={duration}
                        >
                          {duration}
                        </option>
                      ))}

                    </select>

                    <p className="mt-2 text-xs text-slate-500">
                      Select Unknown if you do not know
                      how long the interruption may last.
                    </p>

                  </div>

                )}

              </section>

              {/* Section 3: Additional notes */}
              <section>

                <div className="mb-5 flex items-center gap-3 border-b border-slate-200 pb-4">

                  <div className="rounded-md bg-brand-50 p-2.5">
                    <FileText
                      size={22}
                      className="text-brand-700"
                    />
                  </div>

                  <div>

                    <p className="text-xs font-bold text-brand-500">
                      STEP 03
                    </p>

                    <h2 className="font-extrabold text-brand-900">
                      Additional information
                    </h2>

                  </div>

                </div>

                <label
                  htmlFor="notes"
                  className="mb-2 block text-sm font-semibold text-brand-900"
                >
                  Report notes (optional)
                </label>

                <textarea
                  id="notes"
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Describe what is happening in your area..."
                  rows={5}
                  maxLength={1000}
                  disabled={submitting}
                  className={`${inputStyle} resize-y`}
                />

                <div className="mt-2 flex justify-between gap-3 text-xs text-slate-500">

                  <span>
                    Provide accurate and relevant information.
                  </span>

                  <span>
                    {form.notes.length}/1000
                  </span>

                </div>

              </section>

              {/* Submit button */}
              <div className="border-t border-slate-200 pt-6">

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-3 rounded-md bg-brand-700 px-5 py-4 text-sm font-bold text-white transition hover:bg-brand-800 disabled:opacity-60"
                >

                  {submitting ? (
                    <>
                      <LoaderCircle
                        size={20}
                        className="animate-spin"
                      />
                      Submitting report...
                    </>
                  ) : (
                    <>
                      <Send size={19} />
                      Submit electricity report
                    </>
                  )}

                </button>

                <p className="mt-3 text-center text-xs leading-relaxed text-slate-500">
                  Your report will be publicly visible
                  to the GridWatch GH community.
                </p>

              </div>

            </form>

            {/* Right sidebar */}
            <aside className="space-y-5">

              {/* Reporter information */}
              <section className="rounded-lg border border-slate-200 bg-white p-5">

                <h2 className="flex items-center gap-2 font-bold text-brand-900">
                  <UserRound size={19} />
                  Reporting as
                </h2>

                <div className="mt-4 rounded-md bg-paper p-4">

                  <p className="break-words text-sm font-bold text-brand-900">
                    {user?.full_name || 'Community member'}
                  </p>

                  <p className="mt-1 break-all text-xs text-slate-500">
                    {user?.email}
                  </p>

                  <p className="mt-2 text-xs font-medium text-brand-600">
                    Authenticated account
                  </p>

                </div>

              </section>

              {/* Live report summary */}
              <section className="rounded-lg border border-slate-200 bg-white p-5">

                <h2 className="flex items-center gap-2 font-bold text-brand-900">
                  <ClipboardList size={19} />
                  Report summary
                </h2>

                <div className="mt-5 space-y-4">

                  <div>

                    <p className="text-xs text-slate-500">
                      Community
                    </p>

                    <p className="mt-1 break-words text-sm font-semibold text-brand-900">
                      {form.area.trim() || 'Not entered'}
                    </p>

                  </div>

                  <div className="border-t border-slate-200 pt-4">

                    <p className="text-xs text-slate-500">
                      Electricity status
                    </p>

                    <p className={`mt-1 text-sm font-bold ${
                      selectedStatus?.color || 'text-slate-400'
                    }`}>
                      {form.status || 'Not selected'}
                    </p>

                  </div>

                  <div className="border-t border-slate-200 pt-4">

                    <p className="text-xs text-slate-500">
                      Estimated duration
                    </p>

                    <p className="mt-1 text-sm font-semibold text-brand-900">
                      {!form.status
                        ? 'Not selected'
                        : form.status === 'Power On'
                          ? 'Not applicable'
                          : form.estimated_duration}
                    </p>

                  </div>

                  <div className="border-t border-slate-200 pt-4">

                    <p className="text-xs text-slate-500">
                      Verification
                    </p>

                    <p className="mt-1 text-sm font-semibold text-brand-700">
                      Community submitted
                    </p>

                  </div>

                </div>

              </section>

              {/* Reporting guidelines */}
              <section className="rounded-lg border border-brand-100 bg-brand-50 p-5">

                <h2 className="flex items-center gap-2 font-bold text-brand-900">
                  <ShieldCheck size={20} />
                  Reporting guidelines
                </h2>

                <div className="mt-4 space-y-3">

                  {[
                    'Report conditions you have personally observed.',
                    'Provide an accurate community name.',
                    'Avoid duplicate or misleading reports.',
                    'Do not include private personal information.',
                    'Only estimate duration when you have reliable information.'
                  ].map(item => (

                    <div
                      key={item}
                      className="flex items-start gap-2"
                    >

                      <CheckCircle2
                        size={15}
                        className="mt-0.5 shrink-0 text-brand-600"
                      />

                      <p className="text-xs leading-relaxed text-slate-600">
                        {item}
                      </p>

                    </div>

                  ))}

                </div>

              </section>

            </aside>

          </div>

        )}

      </main>

    </div>
  )
}

export default Report
