
import {
  HashRouter,
  Routes,
  Route,
  Link
} from 'react-router-dom'

import { ArrowLeft } from 'lucide-react'

import MainLayout from './components/layout/MainLayout'
import ProtectedRoute from './components/ProtectedRoute'
import AdminRoute from './components/AdminRoute'

import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Outages from './pages/Outages'
import Report from './pages/Report'
import ReportDetails from './pages/ReportDetails'
import MyReports from './pages/MyReports'
import EditReport from './pages/EditReport'
import Profile from './pages/Profile'
import Safety from './pages/Safety'
import AdminDashboard from './pages/AdminDashboard'
import About from './pages/About'

function NotFound() {
  return (
    <section className="flex min-h-[65vh] items-center justify-center bg-paper px-5 py-12">

      <div className="text-center">

        <p className="text-7xl font-extrabold text-brand-700">
          404
        </p>

        <h1 className="mt-5 text-2xl font-extrabold text-brand-900">
          Page not found
        </h1>

        <p className="mt-3 text-sm text-slate-500">
          The page you are looking for does not exist.
        </p>

        <Link
          to="/"
          className="mt-7 inline-flex items-center gap-2 rounded-md bg-brand-700 px-5 py-3 text-sm font-bold text-white hover:bg-brand-800"
        >
          <ArrowLeft size={17} />
          Return home
        </Link>

      </div>

    </section>
  )
}

function App() {
  return (
    <BrowserRouter>

      <Routes>

        {/* Authentication pages */}

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        {/* Administrator workspace */}

        <Route element={<AdminRoute />}>

          <Route
            path="/admin"
            element={<AdminDashboard />}
          />

        </Route>

        {/* Main website layout */}

        <Route element={<MainLayout />}>

          {/* Public pages */}

          <Route index element={<Home />} />

          <Route
            path="/outages"
            element={<Outages />}
          />

          <Route
            path="/outages/:id"
            element={<ReportDetails />}
          />

          <Route
            path="/safety"
            element={<Safety />}
          />

          <Route
            path="/about"
            element={<About />}
          />

          {/* Protected user pages */}

          <Route element={<ProtectedRoute />}>

            <Route
              path="/report"
              element={<Report />}
            />

            <Route
              path="/my-reports"
              element={<MyReports />}
            />

            <Route
              path="/my-reports/:id/edit"
              element={<EditReport />}
            />

            <Route
              path="/profile"
              element={<Profile />}
            />

          </Route>

          {/* Unknown routes */}

          <Route path="*" element={<NotFound />} />

        </Route>

      </Routes>

    </BrowserRouter>
  )
}

export default App
