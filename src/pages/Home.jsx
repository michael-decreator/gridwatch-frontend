
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  ArrowRight,
  ArrowUpRight,
  Zap,
  ZapOff,
  Activity,
  Search,
  MapPin,
  RefreshCw,
  Clock3,
  Users,
  ShieldCheck,
  Info,
  AlertCircle,
  Plus,
  Radio,
  LoaderCircle
} from 'lucide-react'

import api from '../services/api'

const statusStyles = {
  'Power On': {
    text: 'text-green-700',
    background: 'bg-green-50',
    dot: 'bg-green-600'
  },
  'Outage': {
    text: 'text-red-700',
    background: 'bg-red-50',
    dot: 'bg-red-600'
  },
  'Low Voltage': {
    text: 'text-amber-700',
    background: 'bg-amber-50',
    dot: 'bg-amber-500'
  }
}

function formatDate(value) {
  if (!value) return 'Date unavailable'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable'
  }

  return date.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Accra'
  })
}

function Home() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [lastUpdated, setLastUpdated] = useState(null)

  // Retrieve actual community reports from the backend
  const loadReports = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/outages')

      if (!Array.isArray(response.data)) {
        throw new Error('Unexpected response from the server')
      }

      setReports(response.data)
      setLastUpdated(new Date())

    } catch (err) {
      console.error(err)

      setError(
        'Unable to retrieve community reports. Please try again.'
      )

    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReports()
  }, [])

  // Calculate statistics from retrieved reports
  const statistics = [
    {
      label: 'Power available',
      description: 'Reports of available electricity',
      value: reports.filter(
        report => report.status === 'Power On'
      ).length,
      icon: Zap,
      colour: 'text-green-700',
      background: 'bg-green-50',
      border: 'border-t-green-600'
    },
    {
      label: 'Outage reports',
      description: 'Reports of power interruptions',
      value: reports.filter(
        report => report.status === 'Outage'
      ).length,
      icon: ZapOff,
      colour: 'text-red-700',
      background: 'bg-red-50',
      border: 'border-t-red-600'
    },
    {
      label: 'Low voltage',
      description: 'Reports of unstable electricity',
      value: reports.filter(
        report => report.status === 'Low Voltage'
      ).length,
      icon: Activity,
      colour: 'text-amber-700',
      background: 'bg-amber-50',
      border: 'border-t-amber-500'
    }
  ]

  // Search and sort community reports
  const filteredReports = reports
    .filter(report =>
      String(report.area || '')
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    )
    .sort(
      (a, b) =>
        new Date(b.created_at) - new Date(a.created_at)
    )

  const visibleReports = filteredReports.slice(0, 6)

  const communities = new Set(
    reports
      .map(report =>
        String(report.area || '').trim().toLowerCase()
      )
      .filter(Boolean)
  ).size

  return (
    <>

      {/* Hero section */}
      <section className="bg-brand-800 text-white">

        <div className="mx-auto grid max-w-7xl lg:grid-cols-2">

          {/* Hero text */}
          <div className="flex flex-col justify-center px-6 py-16 sm:px-10 lg:py-24">

            <div className="mb-6 flex items-center gap-3">

              <span className="h-px w-8 bg-gold" />

              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                Built for our communities
              </span>

            </div>

            <h1 className="font-display text-4xl font-extrabold leading-[1.15] tracking-tight sm:text-5xl lg:text-[56px]">

              Power information,
              closer to home.

            </h1>

            <p className="mt-6 max-w-lg text-base leading-relaxed text-white/70 sm:text-lg">

              Understand electricity conditions in your
              neighbourhood, share power updates and help
              your community stay informed.

            </p>

            <div className="mt-8 flex flex-wrap gap-3">

              <a
                href="#community-reports"
                className="inline-flex items-center gap-3 rounded-md bg-gold px-5 py-3.5 text-sm font-bold text-brand-900 transition hover:bg-yellow-300"
              >
                Explore community reports
                <ArrowRight size={18} />
              </a>

              <Link
                to="/report"
                className="inline-flex items-center gap-2 rounded-md border border-white/30 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <Plus size={18} />
                Submit report
              </Link>

            </div>

            <div className="mt-9 flex items-center gap-2 text-xs text-white/50">

              <Users size={16} />

              Powered by community participation

            </div>

          </div>

          {/* Hero photograph */}
          <div className="relative min-h-[300px] overflow-hidden bg-brand-700 lg:min-h-[470px]">

            <img
              src={`${import.meta.env.BASE_URL}energy-grid.jpg`}
              alt="Electricity transmission infrastructure"
              className="absolute inset-0 h-full w-full object-cover"
              onError={event => {
                event.currentTarget.style.display = 'none'
              }}
            />

            <div className="absolute inset-0 bg-black/20" />

            {/* Image fallback and information */}
            <div className="absolute bottom-6 left-6 right-6">

              <div className="inline-flex items-center gap-3 border-l-2 border-gold bg-brand-900/90 px-4 py-3">

                <Radio size={22} className="text-gold" />

                <div>
                  <p className="text-sm font-semibold">
                    Community electricity monitoring
                  </p>

                  <p className="mt-1 text-xs text-white/60">
                    Ghana · GridWatch-GH
                  </p>
                </div>

              </div>

            </div>

          </div>

        </div>

      </section>

      {/* Electricity overview */}
      <section className="mx-auto max-w-7xl px-6 py-12 lg:px-8">

        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">

          <div>

            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-brand-500">
              Electricity monitor
            </p>

            <h2 className="text-2xl font-extrabold tracking-tight text-brand-900 sm:text-3xl">
              Community power overview
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Summary of available community reports.
            </p>

          </div>

          <button
            type="button"
            onClick={loadReports}
            disabled={loading}
            className="flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50 disabled:opacity-50"
          >

            <RefreshCw
              size={16}
              className={loading ? 'animate-spin' : ''}
            />

            Refresh

          </button>

        </div>

        {/* Connection error */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-center gap-3 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {/* Statistics */}
        <div className="grid gap-4 md:grid-cols-3">

          {statistics.map(stat => {

            const Icon = stat.icon

            return (
              <div
                key={stat.label}
                className={`rounded-md border border-slate-200 border-t-[3px] bg-white p-6 ${stat.border}`}
              >

                <div className="flex items-center justify-between">

                  <div className={`rounded-md p-3 ${stat.background}`}>
                    <Icon size={23} className={stat.colour} />
                  </div>

                  <span className={`font-display text-4xl font-extrabold tabular-nums ${stat.colour}`}>
                    {loading || error ? '—' : stat.value}
                  </span>

                </div>

                <h3 className="mt-5 text-base font-bold text-brand-900">
                  {stat.label}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {stat.description}
                </p>

              </div>
            )
          })}

        </div>

        {/* Data summary */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">

          <div className="flex flex-wrap items-center gap-5">

            <span className="flex items-center gap-2">
              <MapPin size={15} />
              {loading || error ? '—' : communities}
              {' '}communities represented
            </span>

            <span className="flex items-center gap-2">
              <Activity size={15} />
              {loading || error ? '—' : reports.length}
              {' '}total reports
            </span>

          </div>

          {lastUpdated && !error && (
            <span className="flex items-center gap-2">
              <Clock3 size={14} />
              Last refreshed: {formatDate(lastUpdated)}
            </span>
          )}

        </div>

      </section>

      {/* Community reports */}
      <section
        id="community-reports"
        className="mx-auto max-w-7xl scroll-mt-36 px-6 pb-16 lg:px-8"
      >

        <div className="grid items-start gap-8 lg:grid-cols-[1fr_320px]">

          {/* Main reports area */}
          <div>

            <div className="mb-5 flex flex-wrap items-center justify-between gap-4">

              <div>

                <h2 className="text-2xl font-extrabold text-brand-900">
                  Latest community reports
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Find electricity updates for your area.
                </p>

              </div>

              <Link
                to="/outages"
                className="flex items-center gap-2 text-sm font-bold text-brand-700 hover:underline"
              >
                View all reports
                <ArrowUpRight size={17} />
              </Link>

            </div>

            {/* Search */}
            <div className="mb-5 flex items-center gap-3 rounded-md border border-slate-300 bg-white px-4 py-3">

              <Search size={20} className="shrink-0 text-brand-600" />

              <input
                type="search"
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Search town or neighbourhood..."
                aria-label="Search community reports"
                className="w-full bg-transparent py-1 text-sm text-ink outline-none"
              />

            </div>

            {/* Loading state */}
            {loading && (
              <div className="flex items-center justify-center gap-3 rounded-md border border-slate-200 bg-white p-12 text-sm text-slate-500">

                <LoaderCircle
                  size={22}
                  className="animate-spin text-brand-600"
                />

                Loading community reports...

              </div>
            )}

            {/* Error state */}
            {!loading && error && (
              <div className="rounded-md border border-slate-200 bg-white p-8 text-center">

                <AlertCircle
                  size={28}
                  className="mx-auto text-slate-400"
                />

                <p className="mt-3 text-sm text-slate-500">
                  Community reports are currently unavailable.
                </p>

                <button
                  type="button"
                  onClick={loadReports}
                  className="mt-4 text-sm font-semibold text-brand-700 underline"
                >
                  Try again
                </button>

              </div>
            )}

            {/* Empty state */}
            {!loading && !error && visibleReports.length === 0 && (
              <div className="rounded-md border border-slate-200 bg-white p-10 text-center">

                <MapPin
                  size={32}
                  className="mx-auto text-slate-400"
                />

                <h3 className="mt-4 font-bold text-brand-900">
                  No reports found
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {search
                    ? `No electricity reports match "${search}".`
                    : 'No community reports have been submitted yet.'}
                </p>

                <Link
                  to="/report"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand-700"
                >
                  Submit a community report
                  <ArrowRight size={16} />
                </Link>

              </div>
            )}

            {/* Report list */}
            {!loading && !error && visibleReports.length > 0 && (
              <div className="divide-y divide-slate-200 overflow-hidden rounded-md border border-slate-200 bg-white">

                {visibleReports.map(report => {

                  const style = statusStyles[report.status] || {
                    text: 'text-slate-600',
                    background: 'bg-slate-100',
                    dot: 'bg-slate-500'
                  }

                  return (
                    <article
                      key={report.id}
                      className="p-5 transition hover:bg-slate-50"
                    >

                      <div className="flex flex-wrap items-start justify-between gap-3">

                        <div className="flex items-start gap-3">

                          <div className="rounded-md bg-brand-50 p-2.5 text-brand-600">
                            <MapPin size={20} />
                          </div>

                          <div>

                            <h3 className="font-bold text-brand-900">
                              {report.area}
                            </h3>

                            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                              <Clock3 size={13} />
                              {formatDate(report.created_at)}
                            </p>

                          </div>

                        </div>

                        <span className={`inline-flex items-center gap-2 rounded-sm px-3 py-1.5 text-xs font-semibold ${style.text} ${style.background}`}>

                          <span className={`h-2 w-2 rounded-full ${style.dot}`} />

                          {report.status}

                        </span>

                      </div>

                      {report.notes && (
                        <p className="mt-4 text-sm leading-relaxed text-slate-600">
                          {report.notes}
                        </p>
                      )}

                      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-3 text-xs">

                        <span className="flex items-center gap-1.5 text-slate-500">
                          <Users size={15} />

                          {Number(report.confirmation_count || 0)}
                          {' '}community confirmations
                        </span>

                        {report.is_verified ? (
                          <span className="flex items-center gap-1.5 font-semibold text-green-700">
                            <ShieldCheck size={15} />
                            Admin verified
                          </span>
                        ) : (
                          <span className="flex items-center gap-1.5 text-slate-500">
                            <Info size={15} />
                            Community reported
                          </span>
                        )}

                      </div>

                    </article>
                  )
                })}

              </div>
            )}

            {!loading && !error && filteredReports.length > 6 && (
              <p className="mt-4 text-xs text-slate-500">
                Showing 6 of {filteredReports.length} matching reports.
              </p>
            )}

          </div>

          {/* Sidebar */}
          <aside className="space-y-5">

            {/* Reporting call to action */}
            <div className="rounded-md bg-brand-700 p-6 text-white">

              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-md bg-white/10">

                <Radio size={24} className="text-gold" />

              </div>

              <h3 className="text-xl font-extrabold">
                What's happening in your area?
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-white/70">
                Whether your electricity is available,
                interrupted or unstable, your report
                can help keep others informed.
              </p>

              <Link
                to="/report"
                className="mt-6 flex items-center justify-between rounded-md bg-gold px-4 py-3 text-sm font-bold text-brand-900 hover:bg-yellow-300"
              >
                Submit a report
                <ArrowRight size={17} />
              </Link>

            </div>

            {/* Information notice */}
            <div className="rounded-md border border-slate-200 bg-white p-6">

              <Info size={22} className="text-brand-600" />

              <h3 className="mt-4 font-bold text-brand-900">
                Understanding the data
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-slate-500">
                Statistics represent submitted reports,
                not the number of affected households
                or confirmed current outages.
              </p>

              <p className="mt-3 text-sm leading-relaxed text-slate-500">
                Multiple reports may come from the same
                community. Always check the report date
                and verification information.
              </p>

            </div>

            {/* Safety centre */}
            <Link
              to="/safety"
              className="block rounded-md border border-slate-200 bg-white p-6 transition hover:border-brand-500"
            >

              <ShieldCheck
                size={25}
                className="text-brand-600"
              />

              <h3 className="mt-4 font-bold text-brand-900">
                Electrical safety centre
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Learn how to stay safe during power
                interruptions and electrical emergencies.
              </p>

              <span className="mt-4 flex items-center gap-2 text-sm font-bold text-brand-700">
                Explore safety tips
                <ArrowRight size={16} />
              </span>

            </Link>

          </aside>

        </div>

      </section>

    </>
  )
}

export default Home
