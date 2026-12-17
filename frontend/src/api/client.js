import axios from 'axios'

export const api = axios.create({
  baseURL: '/api',
  headers: { Accept: 'application/json' },
  timeout: 15000,
})

const refreshKey = 'floor-ready.refresh'
let pair
let sessionVersion = 0
let pendingRefresh
let logoutInProgress = false
let sessionEvents

export function connectSessionEvents(events) {
  sessionEvents = events
}

function storedRefreshToken() {
  try {
    return globalThis.sessionStorage?.getItem(refreshKey)
  } catch {
    return null
  }
}

function replacePair(next) {
  pair = next
  try {
    if (next) globalThis.sessionStorage?.setItem(refreshKey, next.refresh)
    else globalThis.sessionStorage?.removeItem(refreshKey)
  } catch {
    // The session still works in memory when browser storage is unavailable.
  }
}

export function clearSession() {
  sessionVersion += 1
  replacePair(null)
  sessionEvents?.ended()
}

export function requireJson(response) {
  if (!response.headers['content-type']?.includes('json') || !response.data || typeof response.data !== 'object') {
    throw new Error('Unexpected response from the server.')
  }
  return response.data
}

export function requireUser(user) {
  if (!Number.isInteger(user?.id) || typeof user.name !== 'string'
    || !['admin', 'instructor', 'student'].includes(user.role)) {
    throw new Error('Unexpected account information from the server.')
  }
  return user
}

function readPair(response) {
  const data = requireJson(response)
  const user = requireUser(data.user)
  if (user.status !== 'active' || data.token_type !== 'Bearer'
    || typeof data.access_token !== 'string' || !data.access_token
    || typeof data.refresh_token !== 'string' || !data.refresh_token) {
    throw new Error('Unexpected authentication response from the server.')
  }
  return { user, access: data.access_token, refresh: data.refresh_token }
}

export async function login(credentials) {
  const next = readPair(await api.post('/login', credentials, { session: 'public' }))
  sessionVersion += 1
  replacePair(next)
  return next.user
}

export function refreshSession() {
  if (pendingRefresh?.version === sessionVersion) return pendingRefresh.promise
  const refresh = pair?.refresh ?? storedRefreshToken()
  if (!refresh) return Promise.resolve(null)

  const version = sessionVersion
  const promise = api.post('/refresh', {}, {
    session: 'public',
    headers: { Authorization: 'Bearer ' + refresh },
  }).then((response) => {
    if (version !== sessionVersion) throw new axios.CanceledError()
    const next = readPair(response)
    if (pair && pair.user.id !== next.user.id) {
      clearSession()
      throw new axios.CanceledError()
    }
    replacePair(next)
    sessionEvents?.received(next.user)
    return next.user
  }).catch((error) => {
    if (version === sessionVersion && [401, 403].includes(error.response?.status)) clearSession()
    throw error
  }).finally(() => {
    if (pendingRefresh?.promise === promise) pendingRefresh = null
  })
  pendingRefresh = { version, promise }
  return promise
}

export async function revokeSession() {
  logoutInProgress = true
  try {
    if (pendingRefresh?.version === sessionVersion) await pendingRefresh.promise
    const response = await api.post('/logout', {}, { session: 'logout' })
    if (response.status !== 204) throw new Error('Unexpected sign-out response.')
    clearSession()
  } finally {
    logoutInProgress = false
  }
}

api.interceptors.request.use((config) => {
  const relativeApiRequest = config.baseURL === '/api' && !/^(?:[a-z][a-z0-9+.-]*:|[\\/]{2})/i.test(config.url)
  if (pair && config.session !== 'public' && relativeApiRequest) {
    config.headers.set('Authorization', 'Bearer ' + pair.access)
    config.sessionVersion = sessionVersion
  }
  return config
})

api.interceptors.response.use(
  (response) => {
    const version = response.config.sessionVersion
    if (version != null && version !== sessionVersion) throw new axios.CanceledError()
    if (response.config.adminResponse && response.status !== 204 && Array.isArray(requireJson(response))) {
      throw new Error('Unexpected response from the admin API.')
    }
    return response
  },
  async (error) => {
    const request = error.config
    if (error.response?.status !== 401 || request?.sessionVersion !== sessionVersion || !pair) throw error
    if (logoutInProgress && request.session !== 'logout') throw new axios.CanceledError()
    if (request.sessionRetried) {
      clearSession()
      throw error
    }

    const version = sessionVersion
    // A delayed 401 may refer to a token already rotated by another request.
    if (request.headers.get('Authorization') === 'Bearer ' + pair.access) {
      await refreshSession()
    }
    if (version !== sessionVersion) throw new axios.CanceledError()
    return api({ ...request, sessionRetried: true })
  },
)

export function readApiError(error) {
  const data = error.response?.data
  return {
    status: error.response?.status ?? 0,
    message: typeof data?.message === 'string' ? data.message : 'Could not reach the server. Try again.',
    errors: Object.fromEntries(Object.entries(data?.errors ?? {}).map(([field, messages]) => [field, messages[0]])),
  }
}
