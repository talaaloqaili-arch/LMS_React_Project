import axios from 'axios'
import { api, readError } from '../api.js'
import { store } from '../store/index.js'
import { sessionClosed, sessionOpened } from './authSlice.js'

// The session has two tokens:
//   access token:  short life, saved in Redux, sent with every request
//   refresh token: long life, in a cookie that JavaScript cannot read. It is used only to get a new access token.

// Gets a new access token. If many requests ask together, they all wait for the same answer.
let refreshing = null
export function refreshSession() {
  if (!refreshing) {
    const send = () => axios.post('/api/refresh', null, { headers: { Accept: 'application/json', 'X-Refresh-Cookie': '1' } })
    // The lock stops two browser tabs from using the same refresh token together
    const request = navigator.locks ? navigator.locks.request('refresh', send) : send()
    refreshing = request.then((response) => response.data).finally(() => { refreshing = null })
  }
  return refreshing
}

// Before every request: add the access token
api.interceptors.request.use((request) => {
  const token = store.getState().auth.token
  if (token) request.headers.Authorization = `Bearer ${token}`
  return request
})

// After every request: if the access token is old (401), get a new one and send the request again
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config
    const tokenIsOld = error.response?.status === 401 && store.getState().auth.token && !request.sentAgain
    if (!tokenIsOld) throw readError(error)

    try {
      store.dispatch(sessionOpened(await refreshSession()))
    } catch (refreshError) {
      // The server said no, so the user must log in again
      if ([401, 403].includes(refreshError.response?.status)) store.dispatch(sessionClosed())
      throw readError(error)
    }
    request.sentAgain = true
    return api(request)
  },
)
