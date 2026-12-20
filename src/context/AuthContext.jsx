
import {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react'

import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [sessionMessage, setSessionMessage] = useState('')

  // Remove the current session
  const clearSession = () => {
    localStorage.removeItem('gridwatch_token')
    localStorage.removeItem('gridwatch_user')

    setUser(null)
  }

  // Restore the session when the website loads
  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem('gridwatch_token')

      if (!token) {
        clearSession()
        setLoading(false)
        return
      }

      try {
        const response = await api.get('/profile')

        const profile =
          response.data.user ||
          response.data.profile ||
          response.data

        if (!profile || !profile.id) {
          throw new Error('Invalid profile response')
        }

        setUser(profile)

        localStorage.setItem(
          'gridwatch_user',
          JSON.stringify(profile)
        )
      } catch (error) {
        clearSession()

        setSessionMessage(
          error.response?.data?.message ||
          'Unable to restore your session. Please sign in again.'
        )
      } finally {
        setLoading(false)
      }
    }

    const handleSessionEnded = (event) => {
      clearSession()

      setSessionMessage(
        event.detail?.message ||
        'Your session has ended.'
      )
    }

    window.addEventListener(
      'gridwatch:session-ended',
      handleSessionEnded
    )

    restoreSession()

    return () => {
      window.removeEventListener(
        'gridwatch:session-ended',
        handleSessionEnded
      )
    }
  }, [])

  // Sign in an existing user
  const login = async (email, password) => {
    setSessionMessage('')

    const response = await api.post('/auth/login', {
      email,
      password
    })

    const token = response.data.token

    if (!token) {
      throw new Error('No access token received')
    }

    localStorage.setItem('gridwatch_token', token)

    try {
      const profileResponse = await api.get('/profile')

      const profile =
        profileResponse.data.user ||
        profileResponse.data.profile ||
        profileResponse.data

      if (!profile || !profile.id) {
        throw new Error('Invalid user profile')
      }

      localStorage.setItem(
        'gridwatch_user',
        JSON.stringify(profile)
      )

      setUser(profile)

      return profile

    } catch (error) {
      clearSession()
      throw error
    }
  }

  // Register a new account
  const register = async (userData) => {
    const response = await api.post(
      '/auth/register',
      userData
    )

    return response.data
  }

  // Sign out the current user
  const logout = () => {
    clearSession()
    setSessionMessage('')
  }

  // Retrieve updated user information
  const refreshUser = async () => {
    const response = await api.get('/profile')

    const profile =
      response.data.user ||
      response.data.profile ||
      response.data

    if (!profile || !profile.id) {
      throw new Error('Invalid user profile')
    }

    setUser(profile)

    localStorage.setItem(
      'gridwatch_user',
      JSON.stringify(profile)
    )

    return profile
  }

  const isAuthenticated = Boolean(user)
  const isAdmin = user?.role === 'admin'

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated,
        isAdmin,
        sessionMessage,
        setSessionMessage,
        login,
        register,
        logout,
        refreshUser
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthProvider'
    )
  }

  return context
}

export default AuthContext
