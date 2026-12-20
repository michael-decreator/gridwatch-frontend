
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  LayoutDashboard,
  FileText,
  Users,
  ShieldCheck,
  ClipboardList,
  ArrowLeft,
  RefreshCw,
  Search,
  Plus,
  X,
  Zap,
  Activity,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  BookOpen,
  Trash2,
  Eye,
  Pencil,
  RotateCcw,
  Menu
} from 'lucide-react'

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip
} from 'recharts'

import api from '../services/api'
import { useAuth } from '../context/AuthContext'

const navigation = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'reports', label: 'Reports', icon: FileText },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'safety', label: 'Safety tips', icon: ShieldCheck },
  { id: 'logs', label: 'Audit logs', icon: ClipboardList }
]

const headings = {
  overview: ['Platform overview', 'Monitor community activity and platform performance.'],
  reports: ['Report management', 'Review and moderate community electricity reports.'],
  users: ['User management', 'Manage registered community accounts.'],
  safety: ['Safety tip management', 'Publish and maintain community safety information.'],
  logs: ['Audit logs', 'Review the history of administrative actions.']
}

const inputClass =
  'w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand-500'

const buttonClass =
  'inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition disabled:opacity-50'

function formatDate(value) {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleString('en-GB', {
    timeZone: 'Africa/Accra',
    dateStyle: 'medium',
    timeStyle: 'short'
  })
}

function Status({ children, type = 'neutral' }) {
  const colors = {
    green: 'bg-emerald-50 text-emerald-700',
    red: 'bg-red-50 text-red-700',
    amber: 'bg-amber-50 text-amber-700',
    neutral: 'bg-slate-100 text-slate-600'
  }

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${colors[type]}`}>
      {children}
    </span>
  )
}

function PowerStatus({ status }) {
  return (
    <Status
      type={
        status === 'Power On'
          ? 'green'
          : status === 'Outage'
            ? 'red'
            : 'amber'
      }
    >
      {status}
    </Status>
  )
}

function ActionButton({
  children,
  onClick,
  danger = false,
  disabled = false
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`${buttonClass} ${
        danger
          ? 'bg-red-50 text-red-700 hover:bg-red-100'
          : 'bg-brand-50 text-brand-700 hover:bg-brand-100'
      }`}
    >
      {children}
    </button>
  )
}

function StatCard({ label, value, icon: Icon }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
        <Icon size={22} />
      </div>

      <p className="mt-4 text-3xl font-extrabold text-brand-900">
        {value ?? '—'}
      </p>

      <p className="mt-1 text-sm text-slate-500">
        {label}
      </p>

    </div>
  )
}

function EmptyState({ message = 'No matching records found.' }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">

      <Search size={32} className="mx-auto text-slate-400" />

      <p className="mt-4 text-sm text-slate-500">
        {message}
      </p>

    </div>
  )
}

function Table({ columns, children }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">

      <table className="w-full text-left text-sm">

        <thead className="border-b border-slate-200 bg-slate-50">

          <tr>
            {columns.map(column => (
              <th
                key={column}
                className="whitespace-nowrap px-5 py-4 text-xs font-bold uppercase tracking-wide text-slate-500"
              >
                {column}
              </th>
            ))}
          </tr>

        </thead>

        <tbody className="divide-y divide-slate-100">
          {children}
        </tbody>

      </table>

    </div>
  )
}

function Modal({ title, children, onClose, busy }) {
  useEffect(() => {
    function handleKey(event) {
      if (event.key === 'Escape' && !busy) {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKey)

    return () => {
      window.removeEventListener('keydown', handleKey)
    }
  }, [onClose, busy])

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      onClick={() => !busy && onClose()}
    >

      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={event => event.stopPropagation()}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
      >

        <div className="mb-6 flex items-center justify-between gap-4">

          <h2 className="text-xl font-extrabold text-brand-900">
            {title}
          </h2>

          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={22} />
          </button>

        </div>

        {children}

      </section>

    </div>
  )
}

export default function AdminDashboard() {
  const { user } = useAuth()

  const [section, setSection] = useState('overview')
  const [mobileMenu, setMobileMenu] = useState(false)

  const [stats, setStats] = useState({})
  const [reports, setReports] = useState([])
  const [users, setUsers] = useState([])
  const [tips, setTips] = useState([])

  const [moderationLogs, setModerationLogs] = useState([])
  const [userLogs, setUserLogs] = useState([])
  const [safetyLogs, setSafetyLogs] = useState([])

  const [logType, setLogType] = useState('reports')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [modalError, setModalError] = useState('')

  const [modal, setModal] = useState(null)
  const [reason, setReason] = useState('')
  const [userDetails, setUserDetails] = useState(null)

  const [tipForm, setTipForm] = useState({
    title: '',
    category: '',
    content: ''
  })

  async function loadDashboard() {
    setLoading(true)
    setError('')

    try {
      const [
        statsResponse,
        reportsResponse,
        usersResponse,
        tipsResponse,
        moderationResponse,
        userLogsResponse,
        safetyLogsResponse
      ] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/outages'),
        api.get('/admin/users'),
        api.get('/admin/safety-tips'),
        api.get('/admin/moderation-logs'),
        api.get('/admin/user-management-logs'),
        api.get('/admin/safety-tip-logs')
      ])

      setStats(statsResponse.data)
      setReports(reportsResponse.data)
      setUsers(usersResponse.data)
      setTips(tipsResponse.data)

      setModerationLogs(moderationResponse.data)
      setUserLogs(userLogsResponse.data)
      setSafetyLogs(safetyLogsResponse.data)

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load administrator dashboard.'
      )

    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  useEffect(() => {
    if (!message) return

    const timer = setTimeout(() => {
      setMessage('')
    }, 5000)

    return () => clearTimeout(timer)
  }, [message])

  function changeSection(value) {
    setSection(value)
    setSearch('')
    setFilter('all')
    setMobileMenu(false)
  }

  function closeModal() {
    setModal(null)
    setReason('')
    setModalError('')
    setUserDetails(null)
  }

  function openAction(title, description, endpoint, body = {}) {
    setReason('')
    setModalError('')

    setModal({
      type: 'action',
      title,
      description,
      endpoint,
      body
    })
  }

  async function submitAction(event) {
    event.preventDefault()

    if (busy) return

    if (!reason.trim()) {
      setModalError('Please provide a reason.')
      return
    }

    setBusy(true)
    setModalError('')

    try {
      const response = await api.patch(
        modal.endpoint,
        {
          ...modal.body,
          reason: reason.trim()
        }
      )

      setMessage(
        response.data.message ||
        'Action completed successfully.'
      )

      closeModal()
      await loadDashboard()

    } catch (err) {
      setModalError(
        err.response?.data?.message ||
        'Unable to complete this action.'
      )

    } finally {
      setBusy(false)
    }
  }

  async function viewUser(id) {
    setModalError('')
    setUserDetails(null)

    setModal({
      type: 'user',
      title: 'User profile and activity'
    })

    setBusy(true)

    try {
      const response = await api.get(`/admin/users/${id}`)
      setUserDetails(response.data)

    } catch (err) {
      setModalError(
        err.response?.data?.message ||
        'Unable to retrieve user information.'
      )

    } finally {
      setBusy(false)
    }
  }

  function openTipForm(tip = null) {
    setReason('')
    setModalError('')

    setTipForm({
      title: tip?.title || '',
      category: tip?.category || '',
      content: tip?.content || ''
    })

    setModal({
      type: 'tip',
      title: tip ? 'Edit safety tip' : 'Create safety tip',
      tip
    })
  }

  async function submitTip(event) {
    event.preventDefault()

    if (busy) return

    const payload = {
      title: tipForm.title.trim(),
      category: tipForm.category.trim(),
      content: tipForm.content.trim(),
      reason: reason.trim()
    }

    if (
      !payload.title ||
      !payload.category ||
      !payload.content ||
      !payload.reason
    ) {
      setModalError('Please complete all fields.')
      return
    }

    setBusy(true)
    setModalError('')

    try {
      const response = modal.tip
        ? await api.put(
            `/admin/safety-tips/${modal.tip.id}`,
            payload
          )
        : await api.post('/admin/safety-tips', payload)

      setMessage(response.data.message)

      closeModal()
      await loadDashboard()

    } catch (err) {
      setModalError(
        err.response?.data?.message ||
        'Unable to save safety tip.'
      )

    } finally {
      setBusy(false)
    }
  }

  function matchesSearch(values) {
    const term = search.trim().toLowerCase()

    return values.some(value =>
      String(value ?? '').toLowerCase().includes(term)
    )
  }

  const filteredReports = reports.filter(report => {
    const matches = matchesSearch([
      report.id,
      `GW-${String(report.id).padStart(6, '0')}`,
      report.area,
      report.status,
      report.reported_by,
      report.notes
    ])

    const matchesFilter =
      filter === 'all' ||
      (filter === 'active' && !report.is_deleted) ||
      (filter === 'removed' && report.is_deleted) ||
      (filter === 'verified' &&
        report.is_verified && !report.is_deleted) ||
      (filter === 'unverified' &&
        !report.is_verified && !report.is_deleted) ||
      (report.status === filter && !report.is_deleted)

    return matches && matchesFilter
  })

  const filteredUsers = users.filter(account => {
    const matches = matchesSearch([
      account.full_name,
      account.email,
      account.city,
      account.neighborhood,
      account.role
    ])

    const matchesFilter =
      filter === 'all' ||
      (filter === 'active' && !account.is_suspended) ||
      (filter === 'suspended' && account.is_suspended) ||
      account.role === filter

    return matches && matchesFilter
  })

  const filteredTips = tips.filter(tip => {
    const matches = matchesSearch([
      tip.title,
      tip.category,
      tip.content
    ])

    const matchesFilter =
      filter === 'all' ||
      (filter === 'active' && !tip.is_deleted) ||
      (filter === 'removed' && tip.is_deleted)

    return matches && matchesFilter
  })

  const currentLogs =
    logType === 'reports'
      ? moderationLogs
      : logType === 'users'
        ? userLogs
        : safetyLogs

  const filteredLogs = currentLogs.filter(log =>
    matchesSearch([
      log.admin_name,
      log.action,
      log.reason,
      log.report_id,
      log.target_user_name,
      log.current_tip_title,
      log.safety_tip_id
    ])
  )

  const chartData = [
    {
      name: 'Power On',
      value: Number(stats.power_on_reports || 0),
      color: '#36765b'
    },
    {
      name: 'Outage',
      value: Number(stats.outage_reports || 0),
      color: '#dc6666'
    },
    {
      name: 'Low Voltage',
      value: Number(stats.low_voltage_reports || 0),
      color: '#d5a642'
    }
  ]

  const chartTotal = chartData.reduce(
    (total, item) => total + item.value,
    0
  )

  function renderSearch(options, placeholder) {
    return (
      <div className="mb-5 grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3">

        <div className="relative sm:col-span-2">

          <Search
            size={18}
            className="absolute left-4 top-3.5 text-slate-400"
          />

          <input
            type="search"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder={placeholder}
            aria-label={placeholder}
            className={`${inputClass} pl-11`}
          />

        </div>

        <select
          value={filter}
          onChange={event => setFilter(event.target.value)}
          aria-label="Filter records"
          className={inputClass}
        >
          {options.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

      </div>
    )
  }

  function renderOverview() {
    return (
      <div className="space-y-6">

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <StatCard
            label="Registered users"
            value={stats.total_users}
            icon={Users}
          />

          <StatCard
            label="Total reports"
            value={stats.total_reports}
            icon={FileText}
          />

          <StatCard
            label="Active outage areas"
            value={stats.active_outage_areas}
            icon={Zap}
          />

          <StatCard
            label="Active reports"
            value={stats.active_reports}
            icon={Activity}
          />

          <StatCard
            label="Verified reports"
            value={stats.verified_reports}
            icon={ShieldCheck}
          />

          <StatCard
            label="Active safety tips"
            value={stats.active_safety_tips}
            icon={BookOpen}
          />

          <StatCard
            label="Community confirmations"
            value={stats.total_confirmations}
            icon={CheckCircle2}
          />

          <StatCard
            label="Removed reports"
            value={stats.removed_reports}
            icon={Trash2}
          />

          <StatCard
            label="Suspended accounts"
            value={users.filter(item => item.is_suspended).length}
            icon={Users}
          />

          <StatCard
            label="Administrative actions"
            value={
              moderationLogs.length +
              userLogs.length +
              safetyLogs.length
            }
            icon={ClipboardList}
          />

        </div>

        <div className="grid gap-5 xl:grid-cols-2">

          <section className="rounded-xl border border-slate-200 bg-white p-6">

            <h2 className="text-lg font-extrabold text-brand-900">
              Electricity report breakdown
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Distribution of active community reports
            </p>

            {chartTotal > 0 ? (
              <div className="relative mt-4 h-64">

                <ResponsiveContainer width="100%" height="100%">

                  <PieChart>

                    <Pie
                      data={chartData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={65}
                      outerRadius={95}
                      paddingAngle={3}
                    >
                      {chartData.map(item => (
                        <Cell
                          key={item.name}
                          fill={item.color}
                        />
                      ))}
                    </Pie>

                    <Tooltip />

                  </PieChart>

                </ResponsiveContainer>

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">

                  <p className="text-3xl font-extrabold text-brand-900">
                    {chartTotal}
                  </p>

                  <p className="text-xs text-slate-500">
                    Active reports
                  </p>

                </div>

              </div>
            ) : (
              <p className="py-20 text-center text-sm text-slate-500">
                No active reports available.
              </p>
            )}

            <div className="space-y-3">

              {chartData.map(item => (
                <div
                  key={item.name}
                  className="flex items-center gap-3 text-sm"
                >

                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />

                  <span className="flex-1 text-slate-600">
                    {item.name}
                  </span>

                  <strong>{item.value}</strong>

                </div>
              ))}

            </div>

          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6">

            <h2 className="text-lg font-extrabold text-brand-900">
              Moderation overview
            </h2>

            <div className="mt-6 space-y-5">

              {[
                ['Verified reports', stats.verified_reports],
                ['Awaiting verification', stats.unverified_reports],
                ['Removed reports', stats.removed_reports],
                ['Removed safety tips', stats.removed_safety_tips],
                ['Report moderation actions', moderationLogs.length],
                ['User management actions', userLogs.length],
                ['Safety management actions', safetyLogs.length]
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between border-b border-slate-100 pb-3 text-sm"
                >

                  <span className="text-slate-600">
                    {label}
                  </span>

                  <strong className="text-brand-900">
                    {value ?? 0}
                  </strong>

                </div>
              ))}

            </div>

          </section>

        </div>

        <section className="rounded-xl border border-slate-200 bg-white p-6">

          <div className="mb-5 flex items-center justify-between">

            <h2 className="text-lg font-extrabold text-brand-900">
              Recent community reports
            </h2>

            <ActionButton onClick={() => changeSection('reports')}>
              View all
            </ActionButton>

          </div>

          {reports.filter(item => !item.is_deleted).length === 0 ? (
            <EmptyState message="No active reports yet." />
          ) : (
            reports
              .filter(item => !item.is_deleted)
              .slice(0, 5)
              .map(report => (
                <div
                  key={report.id}
                  className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 py-4"
                >

                  <div>

                    <p className="font-bold text-brand-900">
                      {report.area}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {report.reported_by} · {formatDate(report.created_at)}
                    </p>

                  </div>

                  <PowerStatus status={report.status} />

                  <Link
                    to={`/outages/${report.id}`}
                    className="text-sm font-bold text-brand-700"
                  >
                    View report
                  </Link>

                </div>
              ))
          )}

        </section>

      </div>
    )
  }

  function renderReports() {
    return (
      <>

        {renderSearch([
          { value: 'all', label: 'All reports' },
          { value: 'active', label: 'Active reports' },
          { value: 'removed', label: 'Removed reports' },
          { value: 'verified', label: 'Verified reports' },
          { value: 'unverified', label: 'Unverified reports' },
          { value: 'Power On', label: 'Power On' },
          { value: 'Outage', label: 'Outage' },
          { value: 'Low Voltage', label: 'Low Voltage' }
        ], 'Search community, reporter or reference...')}

        <p className="mb-4 text-sm text-slate-500">
          {filteredReports.length} reports found
        </p>

        {filteredReports.length === 0 ? (
          <EmptyState />
        ) : (
          <Table columns={[
            'Report',
            'Power status',
            'Reporter',
            'Verification',
            'Confirmations',
            'Actions'
          ]}>

            {filteredReports.map(report => (
              <tr key={report.id} className="hover:bg-slate-50/50">

                <td className="min-w-48 px-5 py-4">

                  <p className="font-bold text-brand-900">
                    {report.area}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    GW-{String(report.id).padStart(6, '0')}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {formatDate(report.created_at)}
                  </p>

                  {report.is_deleted && (
                    <p className="mt-2 text-xs text-red-600">
                      {report.deletion_reason || 'Removed'}
                    </p>
                  )}

                </td>

                <td className="whitespace-nowrap px-5 py-4">
                  <PowerStatus status={report.status} />
                </td>

                <td className="min-w-40 px-5 py-4">

                  <p className="font-medium">
                    {report.reported_by}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {report.reporter_email}
                  </p>

                </td>

                <td className="px-5 py-4">

                  <Status type={
                    report.is_deleted
                      ? 'red'
                      : report.is_verified
                        ? 'green'
                        : 'amber'
                  }>
                    {report.is_deleted
                      ? 'Removed'
                      : report.is_verified
                        ? 'Verified'
                        : 'Pending'}
                  </Status>

                </td>

                <td className="px-5 py-4">
                  {report.confirmation_count}
                </td>

                <td className="min-w-52 px-5 py-4">

                  <div className="flex flex-wrap gap-2">

                    <ActionButton
                      onClick={() => setModal({
                        type: 'report',
                        title: 'Report details',
                        report
                      })}
                    >
                      <Eye size={14} />
                      View
                    </ActionButton>

                    {report.is_deleted ? (

                      <ActionButton
                        disabled={busy}
                        onClick={() => openAction(
                          'Restore report',
                          `Restore the report for ${report.area}? It will become publicly visible again.`,
                          `/admin/outages/${report.id}/restore`
                        )}
                      >
                        <RotateCcw size={14} />
                        Restore
                      </ActionButton>

                    ) : (
                      <>

                        <ActionButton
                          disabled={busy}
                          onClick={() => openAction(
                            report.is_verified
                              ? 'Unverify report'
                              : 'Verify report',
                            `Change the verification status of the report for ${report.area}.`,
                            `/admin/outages/${report.id}/verify`,
                            { is_verified: !report.is_verified }
                          )}
                        >
                          <ShieldCheck size={14} />
                          {report.is_verified ? 'Unverify' : 'Verify'}
                        </ActionButton>

                        <ActionButton
                          danger
                          disabled={busy}
                          onClick={() => openAction(
                            'Remove report',
                            `Remove the report for ${report.area} from public view.`,
                            `/admin/outages/${report.id}/remove`
                          )}
                        >
                          <Trash2 size={14} />
                          Remove
                        </ActionButton>

                      </>
                    )}

                  </div>

                </td>

              </tr>
            ))}

          </Table>
        )}

      </>
    )
  }

  function renderUsers() {
    return (
      <>

        {renderSearch([
          { value: 'all', label: 'All accounts' },
          { value: 'active', label: 'Active accounts' },
          { value: 'suspended', label: 'Suspended accounts' },
          { value: 'admin', label: 'Administrators' },
          { value: 'user', label: 'Regular users' }
        ], 'Search name, email or community...')}

        <p className="mb-4 text-sm text-slate-500">
          {filteredUsers.length} accounts found
        </p>

        {filteredUsers.length === 0 ? (
          <EmptyState />
        ) : (
          <Table columns={[
            'Account',
            'Location',
            'Role',
            'Status',
            'Reports',
            'Actions'
          ]}>

            {filteredUsers.map(account => (
              <tr key={account.id}>

                <td className="min-w-48 px-5 py-4">

                  <p className="font-bold text-brand-900">
                    {account.full_name}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {account.email}
                  </p>

                </td>

                <td className="min-w-32 px-5 py-4">

                  <p>{account.neighborhood || '—'}</p>

                  <p className="text-xs text-slate-500">
                    {account.city || '—'}
                  </p>

                </td>

                <td className="px-5 py-4">

                  <Status type={account.role === 'admin' ? 'green' : 'neutral'}>
                    {account.role}
                  </Status>

                </td>

                <td className="px-5 py-4">

                  <Status type={account.is_suspended ? 'red' : 'green'}>
                    {account.is_suspended ? 'Suspended' : 'Active'}
                  </Status>

                </td>

                <td className="px-5 py-4">
                  {account.total_reports}
                </td>

                <td className="min-w-44 px-5 py-4">

                  <div className="flex flex-wrap gap-2">

                    <ActionButton
                      disabled={busy}
                      onClick={() => viewUser(account.id)}
                    >
                      <Eye size={14} />
                      View
                    </ActionButton>

                    {account.role !== 'admin' &&
                      Number(account.id) !== Number(user?.id) && (

                      <ActionButton
                        danger={!account.is_suspended}
                        disabled={busy}
                        onClick={() => openAction(
                          account.is_suspended
                            ? 'Reactivate account'
                            : 'Suspend account',
                          account.is_suspended
                            ? `Restore account access for ${account.full_name}.`
                            : `Prevent ${account.full_name} from accessing protected platform features.`,
                          `/admin/users/${account.id}/${
                            account.is_suspended
                              ? 'reactivate'
                              : 'suspend'
                          }`
                        )}
                      >
                        {account.is_suspended
                          ? 'Reactivate'
                          : 'Suspend'}
                      </ActionButton>

                    )}

                  </div>

                </td>

              </tr>
            ))}

          </Table>
        )}

      </>
    )
  }

  function renderSafety() {
    return (
      <>

        <div className="mb-5 flex justify-end">

          <button
            type="button"
            disabled={busy}
            onClick={() => openTipForm()}
            className="flex items-center gap-2 rounded-lg bg-brand-700 px-5 py-3 text-sm font-bold text-white hover:bg-brand-800"
          >
            <Plus size={18} />
            Create safety tip
          </button>

        </div>

        {renderSearch([
          { value: 'all', label: 'All safety tips' },
          { value: 'active', label: 'Active tips' },
          { value: 'removed', label: 'Removed tips' }
        ], 'Search safety tips...')}

        <p className="mb-4 text-sm text-slate-500">
          {filteredTips.length} safety tips found
        </p>

        {filteredTips.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">

            {filteredTips.map(tip => (
              <article
                key={tip.id}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-6"
              >

                <div className="flex items-start justify-between gap-3">

                  <ShieldCheck
                    size={28}
                    className="text-brand-600"
                  />

                  <Status type={tip.is_deleted ? 'red' : 'green'}>
                    {tip.is_deleted ? 'Removed' : 'Published'}
                  </Status>

                </div>

                <p className="mt-4 text-xs font-bold uppercase text-brand-600">
                  {tip.category}
                </p>

                <h2 className="mt-2 text-lg font-extrabold text-brand-900">
                  {tip.title}
                </h2>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                  {tip.content}
                </p>

                <p className="mt-4 text-xs text-slate-400">
                  Created by {tip.creator_name || 'Administrator'}
                  {' · '}
                  {formatDate(tip.created_at)}
                </p>

                {tip.is_deleted && (
                  <p className="mt-3 text-xs text-red-600">
                    Reason: {tip.deletion_reason || 'Not specified'}
                  </p>
                )}

                <div className="mt-auto pt-5">

                  <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">

                    {tip.is_deleted ? (

                      <ActionButton
                        disabled={busy}
                        onClick={() => openAction(
                          'Restore safety tip',
                          `Publish "${tip.title}" again.`,
                          `/admin/safety-tips/${tip.id}/restore`
                        )}
                      >
                        <RotateCcw size={14} />
                        Restore
                      </ActionButton>

                    ) : (
                      <>

                        <ActionButton
                          disabled={busy}
                          onClick={() => openTipForm(tip)}
                        >
                          <Pencil size={14} />
                          Edit
                        </ActionButton>

                        <ActionButton
                          danger
                          disabled={busy}
                          onClick={() => openAction(
                            'Remove safety tip',
                            `Remove "${tip.title}" from the public Safety Centre.`,
                            `/admin/safety-tips/${tip.id}/remove`
                          )}
                        >
                          <Trash2 size={14} />
                          Remove
                        </ActionButton>

                      </>
                    )}

                  </div>

                </div>

              </article>
            ))}

          </div>
        )}

      </>
    )
  }

  function renderLogs() {
    return (
      <>

        <div className="mb-5 flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-2">

          {[
            ['reports', 'Report moderation'],
            ['users', 'User management'],
            ['safety', 'Safety tips']
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setLogType(id)
                setSearch('')
              }}
              className={`flex-1 rounded-lg px-4 py-3 text-sm font-bold ${
                logType === id
                  ? 'bg-brand-700 text-white'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}

        </div>

        <div className="relative mb-5">

          <Search
            size={18}
            className="absolute left-4 top-3.5 text-slate-400"
          />

          <input
            type="search"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder="Search administrator, action or reason..."
            aria-label="Search audit logs"
            className={`${inputClass} pl-11`}
          />

        </div>

        <p className="mb-4 text-sm text-slate-500">
          {filteredLogs.length} audit records
        </p>

        {filteredLogs.length === 0 ? (
          <EmptyState message="No matching audit records." />
        ) : (
          <Table columns={[
            'Administrator',
            'Action',
            'Target',
            'Reason',
            'Date'
          ]}>

            {filteredLogs.map(log => (
              <tr key={log.id}>

                <td className="min-w-36 px-5 py-4 font-medium">
                  {log.admin_name}
                </td>

                <td className="px-5 py-4">

                  <Status type={
                    ['REMOVE', 'SUSPEND'].includes(log.action)
                      ? 'red'
                      : ['RESTORE', 'REACTIVATE', 'VERIFY', 'CREATE'].includes(log.action)
                        ? 'green'
                        : 'amber'
                  }>
                    {log.action}
                  </Status>

                </td>

                <td className="min-w-36 px-5 py-4">

                  {logType === 'reports'
                    ? `Report #${log.report_id}`
                    : logType === 'users'
                      ? log.target_user_name
                      : log.current_tip_title ||
                        `Safety tip #${log.safety_tip_id}`}

                </td>

                <td className="min-w-48 px-5 py-4 text-slate-600">
                  {log.reason || '—'}
                </td>

                <td className="min-w-40 px-5 py-4 text-xs text-slate-500">
                  {formatDate(log.created_at)}
                </td>

              </tr>
            ))}

          </Table>
        )}

      </>
    )
  }

  return (
    <div className="min-h-screen bg-paper">

      <div className="flex min-h-screen flex-col lg:flex-row">

        {/* Administrator sidebar */}

        <aside className="bg-brand-900 text-white lg:w-64 lg:shrink-0">

          <div className="p-6">

            <div className="flex items-center justify-between">

              <div className="flex items-center gap-3">

                <div className="rounded-xl bg-white/10 p-3">
                  <Zap size={24} className="text-gold" />
                </div>

                <div>

                  <p className="font-display font-extrabold">
                    GridWatch-GH
                  </p>

                  <p className="text-xs text-white/50">
                    Administration
                  </p>

                </div>

              </div>

              <button
                type="button"
                onClick={() => setMobileMenu(!mobileMenu)}
                aria-label="Toggle administrator navigation"
                className="rounded-lg p-2 lg:hidden"
              >
                <Menu size={24} />
              </button>

            </div>

            <div className={`${mobileMenu ? 'block' : 'hidden'} lg:block`}>

              <div className="mt-8 border-t border-white/10 pt-6">

                <p className="mb-3 text-xs font-bold uppercase tracking-widest text-white/40">
                  Workspace
                </p>

                <nav className="space-y-2">

                  {navigation.map(item => {
                    const Icon = item.icon

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => changeSection(item.id)}
                        className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-semibold ${
                          section === item.id
                            ? 'bg-brand-500 text-white'
                            : 'text-white/65 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <Icon size={19} />
                        {item.label}
                      </button>
                    )
                  })}

                </nav>

              </div>

              <div className="mt-10 border-t border-white/10 pt-5">

                <p className="text-sm font-bold">
                  {user?.full_name}
                </p>

                <p className="mt-1 text-xs text-gold">
                  Administrator
                </p>

                <Link
                  to="/"
                  className="mt-5 flex items-center gap-2 text-sm text-white/60 hover:text-white"
                >
                  <ArrowLeft size={17} />
                  Back to website
                </Link>

              </div>

            </div>

          </div>

        </aside>

        {/* Main administrator workspace */}

        <main className="min-w-0 flex-1 p-5 sm:p-8">

          <header className="mb-7 flex flex-wrap items-start justify-between gap-4">

            <div>

              <p className="text-xs font-bold uppercase tracking-widest text-brand-600">
                Administration / {section}
              </p>

              <h1 className="mt-3 font-display text-3xl font-extrabold text-brand-900">
                {headings[section][0]}
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                {headings[section][1]}
              </p>

            </div>

            <button
              type="button"
              disabled={loading || busy}
              onClick={loadDashboard}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-brand-700 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? 'animate-spin' : ''}
              />
              Refresh
            </button>

          </header>

          {message && (
            <div
              role="status"
              className="mb-5 flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700"
            >
              <CheckCircle2 size={21} />
              {message}
            </div>
          )}

          {loading ? (

            <div className="rounded-xl border border-slate-200 bg-white p-16 text-center">

              <LoaderCircle
                size={36}
                className="mx-auto animate-spin text-brand-600"
              />

              <p className="mt-4 text-sm text-slate-500">
                Loading administrator dashboard...
              </p>

            </div>

          ) : error ? (

            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-8 text-center">

              <AlertCircle
                size={32}
                className="mx-auto text-red-600"
              />

              <p className="mt-4 text-sm text-red-700">
                {error}
              </p>

              <button
                type="button"
                onClick={loadDashboard}
                className="mt-5 rounded-lg bg-brand-700 px-5 py-3 text-sm font-bold text-white"
              >
                Try again
              </button>

            </div>

          ) : (

            <>
              {section === 'overview' && renderOverview()}
              {section === 'reports' && renderReports()}
              {section === 'users' && renderUsers()}
              {section === 'safety' && renderSafety()}
              {section === 'logs' && renderLogs()}
            </>

          )}

          <p className="mt-8 text-center text-xs text-slate-400">
            GridWatch-GH · Restricted administrator workspace
          </p>

        </main>

      </div>

      {/* Management dialogs */}

      {modal && (
        <Modal
          title={modal.title}
          onClose={closeModal}
          busy={busy}
        >

          {modalError && (
            <div role="alert" className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {modalError}
            </div>
          )}

          {modal.type === 'action' && (

            <form onSubmit={submitAction}>

              <p className="text-sm leading-6 text-slate-600">
                {modal.description}
              </p>

              <label className="mt-5 block text-sm font-bold text-brand-900">
                Reason for this action

                <textarea
                  required
                  autoFocus
                  maxLength={1000}
                  rows={4}
                  value={reason}
                  onChange={event => setReason(event.target.value)}
                  placeholder="Explain why this action is necessary..."
                  className={`${inputClass} mt-2`}
                />

              </label>

              <p className="mt-2 text-xs text-slate-500">
                This action will be recorded in the administrator audit log.
              </p>

              <div className="mt-6 flex justify-end gap-3">

                <button
                  type="button"
                  disabled={busy}
                  onClick={closeModal}
                  className="rounded-lg border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={busy || !reason.trim()}
                  className="rounded-lg bg-brand-700 px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
                >
                  {busy ? 'Processing...' : 'Confirm action'}
                </button>

              </div>

            </form>

          )}

          {modal.type === 'tip' && (

            <form onSubmit={submitTip} className="space-y-4">

              <label className="block text-sm font-bold text-brand-900">
                Title

                <input
                  required
                  maxLength={150}
                  value={tipForm.title}
                  onChange={event => setTipForm(previous => ({
                    ...previous,
                    title: event.target.value
                  }))}
                  className={`${inputClass} mt-2`}
                />

              </label>

              <label className="block text-sm font-bold text-brand-900">
                Category

                <input
                  required
                  maxLength={100}
                  value={tipForm.category}
                  onChange={event => setTipForm(previous => ({
                    ...previous,
                    category: event.target.value
                  }))}
                  placeholder="e.g. Electrical Safety"
                  className={`${inputClass} mt-2`}
                />

              </label>

              <label className="block text-sm font-bold text-brand-900">
                Safety guidance

                <textarea
                  required
                  rows={6}
                  maxLength={5000}
                  value={tipForm.content}
                  onChange={event => setTipForm(previous => ({
                    ...previous,
                    content: event.target.value
                  }))}
                  className={`${inputClass} mt-2`}
                />

              </label>

              <label className="block text-sm font-bold text-brand-900">
                Reason for creation or update

                <textarea
                  required
                  rows={3}
                  maxLength={1000}
                  value={reason}
                  onChange={event => setReason(event.target.value)}
                  className={`${inputClass} mt-2`}
                />

              </label>

              <div className="flex justify-end gap-3 pt-3">

                <button
                  type="button"
                  disabled={busy}
                  onClick={closeModal}
                  className="rounded-lg border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-lg bg-brand-700 px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
                >
                  {busy
                    ? 'Saving...'
                    : modal.tip
                      ? 'Save changes'
                      : 'Publish safety tip'}
                </button>

              </div>

            </form>

          )}

          {modal.type === 'report' && (

            <div className="space-y-4">

              <div className="flex items-center justify-between">

                <h3 className="text-xl font-extrabold text-brand-900">
                  {modal.report.area}
                </h3>

                <PowerStatus status={modal.report.status} />

              </div>

              {[
                ['Reference', `GW-${String(modal.report.id).padStart(6, '0')}`],
                ['Reporter', modal.report.reported_by],
                ['Email', modal.report.reporter_email],
                ['Estimated duration', modal.report.estimated_duration],
                ['Date submitted', formatDate(modal.report.created_at)],
                ['Confirmations', modal.report.confirmation_count],
                ['Verification', modal.report.is_verified ? 'Verified' : 'Unverified'],
                ['Visibility', modal.report.is_deleted ? 'Removed' : 'Public'],
                ['Removal reason', modal.report.deletion_reason]
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex flex-wrap justify-between gap-2 border-b border-slate-100 pb-3 text-sm"
                >
                  <span className="text-slate-500">{label}</span>
                  <strong className="text-brand-900">
                    {value ?? '—'}
                  </strong>
                </div>
              ))}

              <div className="rounded-lg bg-slate-50 p-4">

                <p className="text-sm font-bold text-brand-900">
                  Report notes
                </p>

                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                  {modal.report.notes || 'No additional notes.'}
                </p>

              </div>

            </div>

          )}

          {modal.type === 'user' && (

            busy ? (

              <div className="py-10 text-center">
                <LoaderCircle
                  size={30}
                  className="mx-auto animate-spin text-brand-600"
                />
              </div>

            ) : userDetails ? (

              <div className="space-y-5">

                <div className="rounded-xl bg-brand-50 p-5">

                  <h3 className="text-xl font-extrabold text-brand-900">
                    {userDetails.user.full_name}
                  </h3>

                  <p className="mt-1 text-sm text-slate-600">
                    {userDetails.user.email}
                  </p>

                  <div className="mt-3 flex gap-2">

                    <Status>{userDetails.user.role}</Status>

                    <Status type={userDetails.user.is_suspended ? 'red' : 'green'}>
                      {userDetails.user.is_suspended ? 'Suspended' : 'Active'}
                    </Status>

                  </div>

                </div>

                {[
                  ['City', userDetails.user.city],
                  ['Neighborhood', userDetails.user.neighborhood],
                  ['Backup setup', userDetails.user.backup_setup],
                  ['Joined', formatDate(userDetails.user.created_at)],
                  ['Suspension reason', userDetails.user.suspension_reason]
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between gap-3 border-b border-slate-100 pb-3 text-sm"
                  >
                    <span className="text-slate-500">{label}</span>
                    <strong>{value || '—'}</strong>
                  </div>
                ))}

                <h3 className="font-bold text-brand-900">
                  Community activity
                </h3>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">

                  {Object.entries(userDetails.activity || {}).map(([key, value]) => (
                    <div
                      key={key}
                      className="rounded-lg border border-slate-200 p-4"
                    >

                      <p className="text-2xl font-extrabold text-brand-900">
                        {value}
                      </p>

                      <p className="mt-1 text-xs capitalize text-slate-500">
                        {key.replaceAll('_', ' ')}
                      </p>

                    </div>
                  ))}

                </div>

                <h3 className="font-bold text-brand-900">
                  Recent reports
                </h3>

                {userDetails.recent_reports.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No reports submitted.
                  </p>
                ) : (
                  userDetails.recent_reports.map(report => (
                    <div
                      key={report.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3 text-sm"
                    >

                      <div>

                        <p className="font-bold">{report.area}</p>

                        <p className="mt-1 text-xs text-slate-500">
                          {formatDate(report.created_at)}
                        </p>

                      </div>

                      <PowerStatus status={report.status} />

                      {report.is_deleted && (
                        <Status type="red">Removed</Status>
                      )}

                    </div>
                  ))
                )}

                <h3 className="font-bold text-brand-900">
                  Account management history
                </h3>

                {userDetails.account_history.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No account management actions recorded.
                  </p>
                ) : (
                  userDetails.account_history.map(log => (
                    <div
                      key={log.id}
                      className="rounded-lg border border-slate-200 p-4"
                    >

                      <Status>{log.action}</Status>

                      <p className="mt-2 text-sm">
                        {log.reason}
                      </p>

                      <p className="mt-2 text-xs text-slate-500">
                        {log.admin_name} · {formatDate(log.created_at)}
                      </p>

                    </div>
                  ))
                )}

              </div>

            ) : null

          )}

        </Modal>
      )}

    </div>
  )
}
