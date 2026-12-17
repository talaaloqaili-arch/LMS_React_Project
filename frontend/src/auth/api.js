import axios from 'axios'

// The access token stays in the Redux store (memory). The refresh token is in an httpOnly cookie.
// So no token is ever saved in localStorage.
export const client = axios.create({ baseURL: '/api', headers: { Accept: 'application/json' }, timeout: 15000 })

let store = null
export const connectStore = (reduxStore) => {
  store = reduxStore
}

// Two open tabs must not use the same refresh token together, so they wait for each other
const oneTabAtATime = (send) => (navigator.locks ? navigator.locks.request('floor-ready-refresh', send) : send())

// If many requests fail together, they all wait for the same refresh
let refreshing = null
export function refreshSession() {
  refreshing ??= oneTabAtATime(() =>
    axios.post('/api/refresh', null, { headers: { Accept: 'application/json', 'X-Refresh-Cookie': '1' }, timeout: 15000 }),
  )
    .then((response) => response.data)
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

// Sends the access token with every request of an axios instance.
// When the token is old, it gets a new one and repeats the request.
export function attachSession(instance) {
  instance.interceptors.request.use((config) => {
    const { token } = store.getState().auth
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  })

  instance.interceptors.response.use(
    (response) => response,
    async (error) => {
      const request = error.config
      if (error.response?.status !== 401 || !store.getState().auth.token || request.retried) throw error

      try {
        store.dispatch({ type: 'auth/sessionRefreshed', payload: await refreshSession() })
      } catch (refreshError) {
        // The server said no, so the session is over. A lost connection does not end it.
        if ([401, 403].includes(refreshError.response?.status)) store.dispatch({ type: 'auth/sessionEnded' })
        throw error
      }
      request.retried = true
      return instance(request)
    },
  )
}

attachSession(client)

// Turns any request error into { message, errors, status }
export function readError(error) {
  const { status, data } = error.response ?? {}
  // The AI also answers with 502 or 503, but with its own message
  if (!status || (status >= 502 && !data?.message)) {
    return { message: 'Cannot reach the server. Check that the backend is running.', errors: {}, status: 0 }
  }
  if (status === 429) return { message: 'Too many tries. Wait a minute and try again.', errors: {}, status }

  const errors = {}
  for (const [field, messages] of Object.entries(data?.errors ?? {})) errors[field] = messages[0]
  const message = Object.values(errors)[0] ?? (status === 500 ? 'Something went wrong on the server. Try again.' : data?.message)
  return { message: message ?? 'Something went wrong. Try again.', errors, status }
}
