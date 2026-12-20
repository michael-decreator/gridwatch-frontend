
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import {
  ShieldCheck,
  ShieldAlert,
  Bookmark,
  Search,
  Zap,
  BookOpen,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  LoaderCircle,
  X,
  CheckCircle2,
  AlertCircle,
  Lightbulb
} from 'lucide-react'

import api from '../services/api'
import { useAuth } from '../context/AuthContext'

function categoryIcon(category) {
  const value = (category || '').toLowerCase()

  if (value.includes('electrical')) return Zap
  if (value.includes('emergency')) return ShieldAlert
  if (value.includes('outage')) return Lightbulb
  if (value.includes('fire')) return AlertTriangle

  return ShieldCheck
}

function SafetyCard({
  tip,
  saved,
  busy,
  disabled,
  onToggle
}) {
  const Icon = categoryIcon(tip.category)

  return (
    <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-brand-100 hover:shadow-md">

      <div className="flex items-start justify-between gap-4">

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
          <Icon size={24} />
        </div>

        <button
          type="button"
          onClick={() => onToggle(tip.id)}
          disabled={busy || disabled}
          aria-pressed={saved}
          aria-label={saved ? 'Remove bookmark' : 'Save safety tip'}
          title={saved ? 'Remove bookmark' : 'Save safety tip'}
          className={`rounded-xl border p-3 transition disabled:opacity-50 ${
            saved
              ? 'border-brand-100 bg-brand-50 text-brand-700'
              : 'border-slate-200 text-slate-400 hover:bg-brand-50 hover:text-brand-700'
          }`}
        >
          {busy ? (
            <LoaderCircle size={19} className="animate-spin" />
          ) : (
            <Bookmark
              size={19}
              fill={saved ? 'currentColor' : 'none'}
            />
          )}
        </button>

      </div>

      <div className="mt-5">

        <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
          {tip.category || 'General safety'}
        </span>

        <h2 className="mt-4 font-display text-xl font-bold text-brand-900">
          {tip.title}
        </h2>

        <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-600">
          {tip.content}
        </p>

      </div>

      <div className="mt-auto pt-6">

        <div className="flex items-center justify-between border-t border-slate-100 pt-4">

          <span className="flex items-center gap-2 text-xs text-slate-500">
            <BookOpen size={15} />
            Safety guidance
          </span>

          {saved && (
            <span className="flex items-center gap-1 text-xs font-semibold text-brand-600">
              <CheckCircle2 size={14} />
              Saved
            </span>
          )}

        </div>

      </div>

    </article>
  )
}

export default function Safety() {
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [tips, setTips] = useState([])
  const [bookmarks, setBookmarks] = useState([])
  const [loading, setLoading] = useState(true)
  const [bookmarksReady, setBookmarksReady] = useState(false)
  const [error, setError] = useState('')
  const [bookmarkError, setBookmarkError] = useState('')
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [tab, setTab] = useState('all')
  const [busyIds, setBusyIds] = useState([])
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function loadTips() {
      setLoading(true)
      setError('')

      try {
        const response = await api.get('/safety-tips', {
          signal: controller.signal
        })

        if (!Array.isArray(response.data)) {
          throw new Error('Invalid safety tips response')
        }

        if (!controller.signal.aborted) {
          setTips(response.data)
        }

      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err.response?.data?.message ||
            'Unable to load safety tips.'
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadTips()

    return () => controller.abort()

  }, [refreshKey])

  useEffect(() => {
    const controller = new AbortController()

    setBookmarks([])
    setBookmarksReady(false)
    setBookmarkError('')
    setMessage('')
    setBusyIds([])

    if (!isAuthenticated) {
      setTab('all')
      return
    }

    async function loadBookmarks() {
      try {
        const response = await api.get(
          '/safety-tips/bookmarks',
          { signal: controller.signal }
        )

        if (!Array.isArray(response.data)) {
          throw new Error('Invalid bookmarks response')
        }

        if (!controller.signal.aborted) {
          setBookmarks(response.data)
          setBookmarksReady(true)
        }

      } catch (err) {
        if (!controller.signal.aborted) {
          setBookmarkError(
            err.response?.data?.message ||
            'Unable to load your saved tips.'
          )
        }
      }
    }

    loadBookmarks()

    return () => controller.abort()

  }, [isAuthenticated, user?.id, refreshKey])

  useEffect(() => {
    if (!message) return

    const timer = setTimeout(() => {
      setMessage('')
    }, 3500)

    return () => clearTimeout(timer)
  }, [message])

  const savedIds = new Set(
    bookmarks.map(tip => Number(tip.id))
  )

  async function toggleBookmark(id) {
    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: { pathname: '/safety' }
        }
      })
      return
    }

    if (!bookmarksReady || busyIds.includes(id)) return

    const alreadySaved = savedIds.has(Number(id))

    setBusyIds(previous => [...previous, id])
    setBookmarkError('')
    setMessage('')

    try {
      if (alreadySaved) {

        await api.delete(`/safety-tips/bookmarks/${id}`)

        setBookmarks(previous =>
          previous.filter(tip =>
            Number(tip.id) !== Number(id)
          )
        )

        setMessage('Bookmark removed.')

      } else {

        await api.post(`/safety-tips/bookmarks/${id}`)

        const tip = tips.find(item =>
          Number(item.id) === Number(id)
        )

        if (tip) {
          setBookmarks(previous => [
            tip,
            ...previous.filter(item =>
              Number(item.id) !== Number(id)
            )
          ])
        }

        setMessage('Safety tip saved successfully.')
      }

    } catch (err) {
      setBookmarkError(
        err.response?.data?.message ||
        'Unable to update your bookmarks.'
      )

    } finally {
      setBusyIds(previous =>
        previous.filter(item => item !== id)
      )
    }
  }

  const categories = [
    'All',
    ...new Set(
      tips.map(tip => tip.category).filter(Boolean)
    )
  ]

  const source = tab === 'saved' ? bookmarks : tips

  const filteredTips = source.filter(tip => {
    const term = search.trim().toLowerCase()

    const matchesSearch = [
      tip.title,
      tip.category,
      tip.content
    ].some(value =>
      String(value || '').toLowerCase().includes(term)
    )

    const matchesCategory =
      category === 'All' ||
      tip.category === category

    return matchesSearch && matchesCategory
  })

  function changeTab(value) {
    if (value === 'saved' && !isAuthenticated) {
      navigate('/login', {
        state: {
          from: { pathname: '/safety' }
        }
      })
      return
    }

    setTab(value)
    setCategory('All')
    setSearch('')
  }

  function clearFilters() {
    setSearch('')
    setCategory('All')
  }

  return (
    <main className="min-h-screen bg-paper">

      {/* Hero */}
      <section className="relative overflow-hidden bg-brand-800 text-white">

        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/5" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:px-8 lg:grid-cols-2">

          <div>

            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-gold">
              <ShieldCheck size={17} />
              Community safety
            </p>

            <h1 className="mt-5 font-display text-4xl font-extrabold leading-tight sm:text-5xl">
              Stay informed.
              <span className="block text-gold">
                Stay safe.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
              Explore practical safety guidance for electricity
              interruptions, household electrical hazards and
              everyday power-related emergencies.
            </p>

            <a
              href="#safety-library"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-3 text-sm font-bold text-brand-900"
            >
              Explore safety tips
              <ArrowRight size={18} />
            </a>

          </div>

          <div className="hidden justify-center lg:flex">

            <div className="flex h-60 w-60 items-center justify-center rounded-full border border-white/10 bg-white/5">

              <div className="flex h-44 w-44 items-center justify-center rounded-full border border-white/15 bg-white/5">

                <ShieldCheck
                  size={100}
                  strokeWidth={1.2}
                  className="text-gold"
                />

              </div>

            </div>

          </div>

        </div>

      </section>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">

        {/* Safety notice */}
        <section className="mb-8 flex items-start gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5">

          <AlertTriangle
            size={25}
            className="shrink-0 text-amber-700"
          />

          <div>

            <h2 className="font-bold text-amber-900">
              Electrical emergency?
            </h2>

            <p className="mt-2 text-sm leading-6 text-amber-800">
              Keep away from damaged electrical equipment,
              exposed wires and fallen power lines. Contact
              your electricity provider or emergency services
              when there is an immediate danger.
            </p>

          </div>

        </section>

        {/* Summary cards */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">

          <div className="rounded-2xl border border-slate-200 bg-white p-5">

            <BookOpen size={23} className="text-brand-600" />

            <p className="mt-3 text-3xl font-extrabold text-brand-900">
              {loading || error ? '—' : tips.length}
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Available safety tips
            </p>

          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">

            <ShieldCheck size={23} className="text-brand-600" />

            <p className="mt-3 text-3xl font-extrabold text-brand-900">
              {loading || error ? '—' : categories.length - 1}
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Safety categories
            </p>

          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">

            <Bookmark size={23} className="text-brand-600" />

            <p className="mt-3 text-3xl font-extrabold text-brand-900">
              {isAuthenticated && bookmarksReady
                ? bookmarks.length
                : '—'}
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Your saved tips
            </p>

          </div>

        </div>

        {/* Library */}
        <section id="safety-library" className="scroll-mt-32">

          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">

            <div>

              <h2 className="font-display text-2xl font-extrabold text-brand-900">
                Safety library
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Find useful guidance and save tips for later.
              </p>

            </div>

            <button
              type="button"
              disabled={loading || busyIds.length > 0}
              onClick={() => setRefreshKey(previous => previous + 1)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-brand-700 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? 'animate-spin' : ''}
              />
              Refresh
            </button>

          </div>

          {/* Tabs */}
          <div className="mb-5 flex gap-2 rounded-xl border border-slate-200 bg-white p-2">

            <button
              type="button"
              onClick={() => changeTab('all')}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold ${
                tab === 'all'
                  ? 'bg-brand-700 text-white'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <BookOpen size={18} />
              All safety tips
            </button>

            <button
              type="button"
              onClick={() => changeTab('saved')}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold ${
                tab === 'saved'
                  ? 'bg-brand-700 text-white'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Bookmark size={18} />
              Saved tips
              {isAuthenticated && bookmarksReady &&
                ` (${bookmarks.length})`}
            </button>

          </div>

          {/* Search and filtering */}
          <div className="mb-5 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-3">

            <div className="relative sm:col-span-2">

              <Search
                size={19}
                className="absolute left-4 top-3.5 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={event => setSearch(event.target.value)}
                placeholder="Search safety tips..."
                aria-label="Search safety tips"
                className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-brand-500"
              />

            </div>

            <select
              value={category}
              onChange={event => setCategory(event.target.value)}
              aria-label="Filter by safety category"
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand-500"
            >
              {categories.map(item => (
                <option key={item} value={item}>
                  {item === 'All' ? 'All categories' : item}
                </option>
              ))}
            </select>

          </div>

          {message && (
            <div role="status" className="mb-5 flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
              <CheckCircle2 size={20} />
              {message}
            </div>
          )}

          {bookmarkError && (
            <div role="alert" className="mb-5 flex items-center gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={20} />
              {bookmarkError}
            </div>
          )}

          <div className="mb-5 flex items-center justify-between">

            <p className="text-sm text-slate-500">
              {!loading && !error &&
                `${filteredTips.length} safety tips`}
            </p>

            {(search || category !== 'All') && (
              <button
                type="button"
                onClick={clearFilters}
                className="flex items-center gap-1 text-sm font-semibold text-brand-700"
              >
                <X size={16} />
                Clear filters
              </button>
            )}

          </div>

          {loading ? (

            <div className="rounded-2xl border border-slate-200 bg-white p-16 text-center">

              <LoaderCircle
                size={32}
                className="mx-auto animate-spin text-brand-600"
              />

              <p className="mt-4 text-sm text-slate-500">
                Loading safety information...
              </p>

            </div>

          ) : error ? (

            <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">

              <AlertCircle
                size={32}
                className="mx-auto text-red-600"
              />

              <p className="mt-4 text-sm text-red-700">
                {error}
              </p>

              <button
                type="button"
                onClick={() => setRefreshKey(previous => previous + 1)}
                className="mt-5 rounded-xl bg-brand-700 px-5 py-3 text-sm font-bold text-white"
              >
                Try again
              </button>

            </div>

          ) : tab === 'saved' && !bookmarksReady ? (

            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              {bookmarkError
                ? 'Saved tips are unavailable. Please refresh.'
                : 'Loading your saved tips...'}
            </div>

          ) : filteredTips.length === 0 ? (

            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">

              <Bookmark
                size={36}
                className="mx-auto text-slate-400"
              />

              <h3 className="mt-4 text-lg font-bold text-brand-900">
                {tab === 'saved' && bookmarks.length === 0
                  ? 'No saved safety tips yet'
                  : 'No matching safety tips'}
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                {tab === 'saved' && bookmarks.length === 0
                  ? 'Bookmark useful safety tips to find them here later.'
                  : 'Try a different search or category.'}
              </p>

              <button
                type="button"
                onClick={() => {
                  clearFilters()
                  setTab('all')
                }}
                className="mt-5 rounded-xl bg-brand-700 px-5 py-3 text-sm font-bold text-white"
              >
                Browse all tips
              </button>

            </div>

          ) : (

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">

              {filteredTips.map(tip => (
                <SafetyCard
                  key={tip.id}
                  tip={tip}
                  saved={savedIds.has(Number(tip.id))}
                  busy={busyIds.includes(tip.id)}
                  disabled={isAuthenticated && !bookmarksReady}
                  onToggle={toggleBookmark}
                />
              ))}

            </div>

          )}

        </section>

        {/* Guest sign-in invitation */}
        {!isAuthenticated && (
          <section className="mt-10 flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-brand-800 p-7 text-white">

            <div>

              <h2 className="font-display text-xl font-bold">
                Keep useful guidance close.
              </h2>

              <p className="mt-2 text-sm text-white/70">
                Sign in to save safety tips to your personal account.
              </p>

            </div>

            <Link
              to="/login"
              state={{ from: { pathname: '/safety' } }}
              className="rounded-xl bg-gold px-5 py-3 text-sm font-bold text-brand-900"
            >
              Sign in
            </Link>

          </section>
        )}

        <p className="mt-8 text-center text-xs leading-6 text-slate-500">
          GridWatch-GH provides general community safety information.
          It is not a substitute for professional electrical assistance
          or emergency services.
        </p>

      </div>

    </main>
  )
}
