
import { useState, useEffect, useRef } from 'react'

import {
  Link,
  NavLink,
  useNavigate,
  useLocation
} from 'react-router-dom'

import {
  Menu,
  X,
  Plus,
  Globe2,
  ChevronDown,
  UserRound,
  ClipboardList,
  ShieldCheck,
  LogOut,
  LogIn,
  LoaderCircle
} from 'lucide-react'

import BrandLogo from '../ui/BrandLogo'
import { useAuth } from '../../context/AuthContext'

const navigationLinks = [
  { name: 'Home', path: '/' },
  { name: 'Outage Reports', path: '/outages' },
  { name: 'Safety Centre', path: '/safety' },
  { name: 'About', path: '/about' }
]

// Generate initials from the user's full name
function getInitials(name) {
  if (!name || !name.trim()) return 'U'

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(word => word.charAt(0).toUpperCase())
    .join('')
}

function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()

  const {
    user,
    loading,
    isAuthenticated,
    isAdmin,
    logout
  } = useAuth()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)

  const accountRef = useRef(null)
  const accountButtonRef = useRef(null)

  const initials = getInitials(user?.full_name)

  // Close menus whenever the page changes
  useEffect(() => {
    setMobileOpen(false)
    setAccountOpen(false)
  }, [location.pathname])

  // Close account dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = event => {
      if (
        accountRef.current &&
        !accountRef.current.contains(event.target)
      ) {
        setAccountOpen(false)
      }
    }

    const handleEscape = event => {
      if (event.key === 'Escape') {
        setAccountOpen(false)
        setMobileOpen(false)

        if (accountOpen) {
          accountButtonRef.current?.focus()
        }
      }
    }

    document.addEventListener(
      'mousedown',
      handleOutsideClick
    )

    document.addEventListener(
      'keydown',
      handleEscape
    )

    return () => {
      document.removeEventListener(
        'mousedown',
        handleOutsideClick
      )

      document.removeEventListener(
        'keydown',
        handleEscape
      )
    }
  }, [accountOpen])

  // Handle sign out
  const handleLogout = () => {
    logout()

    setAccountOpen(false)
    setMobileOpen(false)

    navigate('/', { replace: true })
  }

  const navLinkStyle = ({ isActive }) =>
    `border-b-2 py-7 text-sm font-semibold transition ${
      isActive
        ? 'border-brand-600 text-brand-700'
        : 'border-transparent text-slate-600 hover:text-brand-700'
    }`

  const accountLinkStyle =
    'flex w-full items-center gap-3 rounded-md px-3 py-3 text-sm font-medium text-slate-700 transition hover:bg-brand-50 hover:text-brand-700'

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">

      {/* Top information bar */}
      <div className="bg-brand-900 text-white">

        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-2 lg:px-8">

          <div className="flex items-center gap-3">

            {/* Ghana flag colours */}
            <div className="flex overflow-hidden rounded-sm">
              <span className="h-3 w-2 bg-red-600" />
              <span className="h-3 w-2 bg-yellow-400" />
              <span className="h-3 w-2 bg-green-600" />
            </div>

            <span className="text-[10px] font-medium text-white/80 sm:text-xs">
              Independent community electricity monitoring
            </span>

          </div>

          <div className="hidden items-center gap-2 text-xs text-white/70 sm:flex">
            <Globe2 size={14} />
            Ghana
          </div>

        </div>

      </div>

      {/* Main navigation */}
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-5 px-5 lg:px-8">

        {/* Website logo */}
        <Link to="/" className="shrink-0">
          <BrandLogo />
        </Link>

        {/* Desktop navigation links */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-6 lg:flex"
        >

          {navigationLinks.map(link => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === '/'}
              className={navLinkStyle}
            >
              {link.name}
            </NavLink>
          ))}

        </nav>

        {/* Desktop account controls */}
        <div className="hidden items-center gap-4 lg:flex">

          {/* Guest sign-in button */}
          {!loading && !isAuthenticated && (
            <Link
              to="/login"
              className="flex items-center gap-2 whitespace-nowrap text-sm font-semibold text-brand-700 hover:text-brand-500"
            >
              <LogIn size={17} />
              Sign In
            </Link>
          )}

          {/* Report button */}
          <Link
            to="/report"
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-brand-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-brand-800"
          >
            <Plus size={18} />
            Report Outage
          </Link>

          {/* Authentication loading indicator */}
          {loading && (
            <LoaderCircle
              size={22}
              className="animate-spin text-brand-600"
            />
          )}

          {/* Signed-in user account */}
          {!loading && isAuthenticated && (
            <div
              ref={accountRef}
              className="relative"
            >

              <button
                ref={accountButtonRef}
                type="button"
                onClick={() => setAccountOpen(!accountOpen)}
                aria-expanded={accountOpen}
                aria-controls="account-dropdown"
                aria-label="Toggle account menu"
                className="flex items-center gap-2 rounded-md border border-slate-200 px-2 py-1.5 transition hover:border-brand-500"
              >

                {/* User initials */}
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-xs font-extrabold text-brand-700">
                  {initials}
                </div>

                <ChevronDown
                  size={16}
                  className={`text-slate-500 transition-transform ${
                    accountOpen ? 'rotate-180' : ''
                  }`}
                />

              </button>

              {/* Account dropdown */}
              {accountOpen && (
                <div
                  id="account-dropdown"
                  className="absolute right-0 top-full mt-3 w-72 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg"
                >

                  {/* Account information */}
                  <div className="border-b border-slate-200 bg-paper p-4">

                    <div className="flex items-center gap-3">

                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-extrabold text-brand-700">
                        {initials}
                      </div>

                      <div className="min-w-0">

                        <p className="truncate text-sm font-bold text-brand-900">
                          {user?.full_name || 'GridWatch User'}
                        </p>

                        <p className="mt-1 truncate text-xs text-slate-500">
                          {user?.email}
                        </p>

                      </div>

                    </div>

                    <div className="mt-3">

                      <span className={`inline-flex items-center gap-1 rounded-sm px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${
                        isAdmin
                          ? 'bg-brand-100 text-brand-700'
                          : 'bg-slate-200 text-slate-600'
                      }`}>

                        {isAdmin && <ShieldCheck size={12} />}

                        {isAdmin
                          ? 'Administrator'
                          : 'Community member'}

                      </span>

                    </div>

                  </div>

                  {/* Account navigation links */}
                  <div className="space-y-1 p-2">

                    <Link
                      to="/profile"
                      onClick={() => setAccountOpen(false)}
                      className={accountLinkStyle}
                    >
                      <UserRound size={18} />
                      My profile
                    </Link>

                    <Link
                      to="/my-reports"
                      onClick={() => setAccountOpen(false)}
                      className={accountLinkStyle}
                    >
                      <ClipboardList size={18} />
                      My reports
                    </Link>

                    {/* Administrator-only link */}
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-3 rounded-md bg-brand-50 px-3 py-3 text-sm font-bold text-brand-700 transition hover:bg-brand-100"
                      >
                        <ShieldCheck size={18} />
                        Admin dashboard
                      </Link>
                    )}

                  </div>

                  {/* Sign out */}
                  <div className="border-t border-slate-200 p-2">

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-md px-3 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-50"
                    >
                      <LogOut size={18} />
                      Sign out
                    </button>

                  </div>

                </div>
              )}

            </div>
          )}

        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          className="rounded-md border border-slate-200 p-2.5 text-brand-700 lg:hidden"
        >

          {mobileOpen
            ? <X size={24} />
            : <Menu size={24} />
          }

        </button>

      </div>

      {/* Mobile navigation */}
      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="max-h-[75vh] overflow-y-auto border-t border-slate-200 bg-white px-5 py-5 lg:hidden"
        >

          {/* Mobile account information */}
          {!loading && isAuthenticated && (
            <div className="mb-5 flex items-center gap-3 rounded-md bg-brand-50 p-4">

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700">
                {initials}
              </div>

              <div className="min-w-0">

                <p className="truncate text-sm font-bold text-brand-900">
                  {user?.full_name || 'GridWatch User'}
                </p>

                <p className="truncate text-xs text-slate-500">
                  {user?.email}
                </p>

                <p className="mt-1 text-xs font-semibold text-brand-600">
                  {isAdmin
                    ? 'Administrator'
                    : 'Community member'}
                </p>

              </div>

            </div>
          )}

          {/* Mobile page links */}
          <nav
            aria-label="Mobile navigation"
            className="space-y-1"
          >

            {navigationLinks.map(link => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block rounded-md px-4 py-3 text-sm font-semibold ${
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}

          </nav>

          {/* Mobile report button */}
          <Link
            to="/report"
            onClick={() => setMobileOpen(false)}
            className="mt-5 flex items-center justify-center gap-2 rounded-md bg-brand-700 px-4 py-3 text-sm font-bold text-white"
          >
            <Plus size={18} />
            Report Outage
          </Link>

          {/* Mobile guest controls */}
          {!loading && !isAuthenticated && (
            <div className="mt-4 grid grid-cols-2 gap-3">

              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="rounded-md border border-brand-700 px-4 py-3 text-center text-sm font-bold text-brand-700"
              >
                Sign In
              </Link>

              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="rounded-md bg-brand-50 px-4 py-3 text-center text-sm font-bold text-brand-700"
              >
                Create Account
              </Link>

            </div>
          )}

          {/* Mobile signed-in controls */}
          {!loading && isAuthenticated && (
            <div className="mt-5 space-y-1 border-t border-slate-200 pt-4">

              <Link
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className={accountLinkStyle}
              >
                <UserRound size={18} />
                My profile
              </Link>

              <Link
                to="/my-reports"
                onClick={() => setMobileOpen(false)}
                className={accountLinkStyle}
              >
                <ClipboardList size={18} />
                My reports
              </Link>

              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className={accountLinkStyle}
                >
                  <ShieldCheck size={18} />
                  Admin dashboard
                </Link>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-md px-3 py-3 text-sm font-semibold text-red-700 hover:bg-red-50"
              >
                <LogOut size={18} />
                Sign out
              </button>

            </div>
          )}

        </div>
      )}

    </header>
  )
}

export default Navbar
