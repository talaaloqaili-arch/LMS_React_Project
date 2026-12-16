import assert from 'node:assert/strict'
import test from 'node:test'
import { AxiosError } from 'axios'
import { adminApi } from '../src/admin/api.js'
import {
  deleteAdminUser,
  loadAdminDashboard,
  loadAdminSession,
  loadAdminUsers,
  store,
} from '../src/admin/store.js'

const admin = { id: 1, name: 'Administrator', role: 'admin', status: 'active' }

function response(config, data, status = 200, contentType = 'application/json') {
  return { config, data, status, headers: { 'content-type': contentType } }
}

function failure(config, status) {
  return new AxiosError('Request failed', 'ERR_BAD_REQUEST', config, undefined, response(config, {}, status))
}

function replaceAdapter(context, adapter) {
  const previous = adminApi.defaults.adapter
  adminApi.defaults.adapter = adapter
  context.after(() => { adminApi.defaults.adapter = previous })
}

test('an HTML response fails the data load without crashing or discarding the session', async (context) => {
  replaceAdapter(context, async (config) => config.url === '/admin/session'
    ? response(config, admin)
    : response(config, '<html>Application shell</html>', 200, 'text/html'))

  await store.dispatch(loadAdminSession())
  await store.dispatch(loadAdminDashboard())

  const state = store.getState().admin
  assert.equal(state.dashboard.status, 'failed')
  assert.equal(state.dashboard.data, null)
  assert.equal(state.session.status, 'ready')
})

for (const status of [401, 403]) {
  test(`a protected read returning ${status} clears the session and cached data`, async (context) => {
    replaceAdapter(context, async (config) => {
      if (config.url === '/admin/session') return response(config, admin)
      if (config.url === '/admin/dashboard') return response(config, { totals: { users: 4 } })
      throw failure(config, status)
    })

    await store.dispatch(loadAdminSession())
    await store.dispatch(loadAdminDashboard())
    assert.equal(store.getState().admin.dashboard.data.totals.users, 4)
    await store.dispatch(loadAdminUsers({ page: 1 }))

    const state = store.getState().admin
    assert.equal(state.session.status, 'failed')
    assert.equal(state.session.error.status, status)
    assert.equal(state.session.user, null)
    assert.equal(state.dashboard.data, null)
    assert.equal(state.users.data, null)
  })
}

test('denial of an account action preserves the administrator session', async (context) => {
  replaceAdapter(context, async (config) => {
    if (config.url === '/admin/session') return response(config, admin)
    throw failure(config, 403)
  })

  await store.dispatch(loadAdminSession())
  const result = await store.dispatch(deleteAdminUser(2))

  assert.equal(result.payload.status, 403)
  assert.equal(store.getState().admin.session.status, 'ready')
})
