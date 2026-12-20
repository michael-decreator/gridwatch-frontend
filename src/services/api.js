
import axios from 'axios'

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    'http://localhost:5000/api',

  timeout: 15000,

  headers: {
    'Content-Type': 'application/json'
  }
})

// Automatically attach the user's access token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('gridwatch_token')

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },

  (error) => Promise.reject(error)
)

// Handle expired sessions and suspended accounts
api.interceptors.response.use(
  (response) => response,

  (error) => {
    const status = error.response?.status
    const code = error.response?.data?.code

    const requestUrl = error.config?.url || ''

    const isAuthRequest =
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/register')

    const expiredSession =
      status === 401 &&
      !isAuthRequest &&
      localStorage.getItem('gridwatch_token')

    const suspendedAccount =
      code === 'ACCOUNT_SUSPENDED' &&
      !isAuthRequest

    if (expiredSession || suspendedAccount) {
      localStorage.removeItem('gridwatch_token')
      localStorage.removeItem('gridwatch_user')

      window.dispatchEvent(
        new CustomEvent('gridwatch:session-ended', {
          detail: {
            message: suspendedAccount
              ? 'Your account has been suspended.'
              : 'Your session has expired. Please sign in again.'
          }
        })
      )
    }

    return Promise.reject(error)
  }
)

export default api
