import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import test from 'node:test'
import { AxiosError } from 'axios'
import { loadAdminDashboard, store } from '../src/admin/store.js'
import { api, clearSession } from '../src/api/client.js'
import { logIn, logOut, restoreAuth } from '../src/auth/authSlice.js'

const admin = { id: 1, name: 'Admin', role: 'admin', status: 'active' }
const key = 'floor-ready.refresh'

function tokenPair() {
  return { user: admin, token_type: 'Bearer', access_token: randomUUID(), refresh_token: randomUUID() }
}

function json(config, data, status = 200) {
  return { config, data, status, headers: { 'content-type': 'application/json' } }
}

function fail(config, status) {
  throw new AxiosError('Request failed', undefined, config, undefined, json(config, {}, status))
}

function useAdapter(context, adapter) {
  const previous = api.defaults.adapter
  const previousStorage = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage')
  const storage = new Map()
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: { getItem: (k) => storage.get(k), setItem: (k, value) => storage.set(k, value), removeItem: (k) => storage.delete(k) },
  })
  clearSession()
  api.defaults.adapter = adapter
  context.after(() => {
    clearSession()
    api.defaults.adapter = previous
    if (previousStorage) Object.defineProperty(globalThis, 'sessionStorage', previousStorage)
    else delete globalThis.sessionStorage
  })
  return storage
}

test('concurrent expired requests share one rotation and retry once with the new access token', async (context) => {
  const first = tokenPair()
  const second = tokenPair()
  let refreshes = 0
  let denied = 0
  let retried = 0
  const storage = useAdapter(context, async (config) => {
    const bearer = config.headers.get('Authorization')
    if (config.url === '/login') return json(config, first)
    if (config.url === '/refresh') {
      refreshes += 1
      assert.ok(bearer === 'Bearer ' + first.refresh_token, 'Refresh must use the refresh credential')
      return json(config, second)
    }
    if (bearer === 'Bearer ' + first.access_token) {
      denied += 1
      return fail(config, 401)
    }
    assert.ok(bearer === 'Bearer ' + second.access_token, 'Replay must use the new access credential')
    retried += 1
    return json(config, { ok: true })
  })
  await store.dispatch(logIn({}))

  await Promise.all([api.get('/user'), api.get('/admin/reports'), api.get('/admin/users')])
  assert.equal(refreshes, 1)
  assert.equal(denied, 3)
  assert.equal(retried, 3)
  assert.ok(storage.get(key) === second.refresh_token)
  assert.equal(storage.size, 1)
  assert.ok(!JSON.stringify(store.getState()).includes(second.access_token))
  assert.ok(!JSON.stringify(store.getState()).includes(second.refresh_token))
})

test('logout can refresh expired access and resets the account and admin cache', async (context) => {
  const first = tokenPair()
  const second = tokenPair()
  const storage = useAdapter(context, async (config) => {
    if (config.url === '/login') return json(config, first)
    if (config.url === '/admin/dashboard') return json(config, { totals: { users: 5 } })
    if (config.url === '/refresh') return json(config, second)
    if (config.url === '/logout') {
      if (!config.sessionRetried) return fail(config, 401)
      assert.ok(config.headers.get('Authorization') === 'Bearer ' + second.access_token)
      return json(config, undefined, 204)
    }
    throw new Error('Unexpected endpoint')
  })
  await store.dispatch(logIn({}))
  await store.dispatch(loadAdminDashboard())
  assert.equal(store.getState().admin.dashboard.data.totals.users, 5)

  assert.equal(await store.dispatch(logOut()), true)
  assert.equal(store.getState().auth.status, 'guest')
  assert.equal(store.getState().admin.dashboard.data, null)
  assert.equal(storage.size, 0)
})

test('logout waits for an in-flight rotation before revoking the new pair', async (context) => {
  const first = tokenPair()
  const second = tokenPair()
  let releaseRefresh
  let refreshStarted
  let logoutCalls = 0
  const started = new Promise((resolve) => { refreshStarted = resolve })
  const release = new Promise((resolve) => { releaseRefresh = resolve })
  useAdapter(context, async (config) => {
    if (config.url === '/login') return json(config, first)
    if (config.url === '/refresh') {
      refreshStarted()
      await release
      return json(config, second)
    }
    if (config.url === '/logout') {
      logoutCalls += 1
      assert.ok(config.headers.get('Authorization') === 'Bearer ' + second.access_token)
      return json(config, undefined, 204)
    }
    if (!config.sessionRetried) return fail(config, 401)
    return json(config, admin)
  })
  await store.dispatch(logIn({}))
  const read = api.get('/user').catch(() => null)
  await started
  const logout = store.dispatch(logOut())
  assert.equal(logoutCalls, 0)
  releaseRefresh()

  assert.equal(await logout, true)
  await read
  assert.equal(logoutCalls, 1)
  assert.equal(store.getState().auth.status, 'guest')
})

test('a revoked stored refresh credential ends restoration without a retry loop', async (context) => {
  let calls = 0
  const storage = useAdapter(context, async (config) => {
    assert.equal(config.url, '/refresh')
    calls += 1
    return fail(config, 401)
  })
  storage.set(key, randomUUID())
  // The app begins in idle. Model the reload in the isolated Redux state for this thunk.
  const dispatched = []
  const getState = () => ({ auth: { status: 'idle', operation: null } })
  await restoreAuth()((action) => dispatched.push(action), getState)

  assert.equal(calls, 1)
  assert.equal(store.getState().auth.status, 'guest')
  assert.equal(storage.size, 0)
  assert.equal(dispatched[0].type, 'auth/started')
})
