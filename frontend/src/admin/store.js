import { configureStore, createAsyncThunk, createSlice, isRejected } from '@reduxjs/toolkit'
import { connectSessionEvents } from '../api/client.js'
import { authEnded, authReceived, authReducer } from '../auth/authSlice.js'
import { adminApi, readApiError } from './api.js'

function createAdminRequest(action, request, options) {
  return createAsyncThunk(
    `admin/${action}`,
    async (input, { rejectWithValue, signal, getState }) => {
      const revision = getState().auth.revision
      const config = { signal, adminResponse: true }
      try {
        const response = await request(input, config)
        if (getState().auth.revision !== revision) return rejectWithValue({ status: 0, message: 'The session changed.' })
        return response.data
      } catch (error) {
        if (getState().auth.revision !== revision) return rejectWithValue({ status: 0, message: 'The session changed.' })
        return rejectWithValue(readApiError(error))
      }
    },
    options,
  )
}

function createAdminLoad(action, resource) {
  return createAdminRequest(action, (_, config) => adminApi.get(`/admin/${resource}`, config), {
    condition: (_, { getState }) => getState().admin[resource].status !== 'loading',
  })
}

export const loadAdminSession = createAdminLoad('loadSession', 'session')
export const loadAdminDashboard = createAdminLoad('loadDashboard', 'dashboard')
export const loadAdminUsers = createAdminRequest('loadUsers', (params, config) => adminApi.get('/admin/users', { ...config, params }))
export const updateAdminUserStatus = createAdminRequest('updateUserStatus', ({ id, action }, config) =>
  adminApi.patch(`/admin/users/${id}/status`, { action }, config),
)
export const deleteAdminUser = createAdminRequest('deleteUser', (id, config) => adminApi.delete(`/admin/users/${id}`, config))
export const loadInstructorApplications = createAdminRequest('loadApprovals', (page, config) =>
  adminApi.get('/admin/approvals', { ...config, params: { page } }),
)
export const decideInstructorApplication = createAdminRequest('decideApproval', ({ id, decision }, config) =>
  adminApi.patch(`/admin/approvals/${id}`, { decision }, config),
)
export const loadAdminReports = createAdminRequest('loadReports', (params, config) => adminApi.get('/admin/reports', { ...config, params }))
export const loadAdminInsights = createAdminRequest('loadInsights', (_, config) => adminApi.get('/insights', config))

const emptyDashboard = { status: 'idle', data: null, error: null }
const emptyList = { ...emptyDashboard, query: null }
const emptyAdminData = {
  dashboard: emptyDashboard,
  users: emptyList,
  approvals: emptyList,
  reports: emptyList,
  insights: emptyList,
}
const initialAdminState = {
  owner: null,
  session: { status: 'idle', user: null, error: null },
  ...emptyAdminData,
}

const isRejectedRead = isRejected(loadAdminDashboard, loadAdminUsers, loadInstructorApplications, loadAdminReports, loadAdminInsights)
const isRejectedMutation = isRejected(updateAdminUserStatus, deleteAdminUser, decideInstructorApplication)

function trackAdminList(builder, key, load) {
  builder
    .addCase(load.pending, (state, { meta }) => {
      state[key] = { status: 'loading', data: null, error: null, query: meta.arg, requestId: meta.requestId }
    })
    .addCase(load.fulfilled, (state, { payload, meta }) => {
      if (state[key].requestId === meta.requestId) {
        state[key] = { status: 'ready', data: payload, error: null, query: meta.arg }
      }
    })
    .addCase(load.rejected, (state, { payload, meta }) => {
      if (state[key].requestId === meta.requestId) {
        state[key] = { status: meta.aborted ? 'idle' : 'failed', data: null, error: payload, query: meta.arg }
      }
    })
}

const adminSlice = createSlice({
  name: 'admin',
  initialState: initialAdminState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(authEnded, () => initialAdminState)
      .addCase(authReceived, (state, { payload }) => {
        const owner = payload.role + ':' + payload.id
        if (owner !== state.owner) return { ...initialAdminState, owner }
      })
      .addCase(loadAdminSession.pending, (state, { meta }) => {
        state.session = { status: 'loading', user: null, error: null, requestId: meta.requestId }
        Object.assign(state, emptyAdminData)
      })
      .addCase(loadAdminSession.fulfilled, (state, { payload, meta }) => {
        if (state.session.requestId === meta.requestId) state.session = { status: 'ready', user: payload, error: null }
      })
      .addCase(loadAdminSession.rejected, (state, { payload, meta }) => {
        if (state.session.requestId === meta.requestId) state.session = { status: 'failed', user: null, error: payload }
      })
      .addCase(loadAdminDashboard.pending, (state, action) => {
        state.dashboard = { status: 'loading', data: null, error: null, requestId: action.meta.requestId }
      })
      .addCase(loadAdminDashboard.fulfilled, (state, action) => {
        if (action.meta.requestId === state.dashboard.requestId) {
          state.dashboard = { status: 'ready', data: action.payload, error: null }
        }
      })
      .addCase(loadAdminDashboard.rejected, (state, action) => {
        if (action.meta.requestId === state.dashboard.requestId) {
          state.dashboard = { status: 'failed', data: null, error: action.payload }
        }
      })
      .addCase(decideInstructorApplication.fulfilled, (state) => {
        state.dashboard = emptyDashboard
        state.users = emptyList
        state.approvals = emptyList
      })
    trackAdminList(builder, 'users', loadAdminUsers)
    trackAdminList(builder, 'approvals', loadInstructorApplications)
    trackAdminList(builder, 'reports', loadAdminReports)
    trackAdminList(builder, 'insights', loadAdminInsights)
    builder.addMatcher(
      (action) => {
        const status = action.payload?.status
        return (status === 401 && (isRejectedRead(action) || isRejectedMutation(action)))
          || (status === 403 && isRejectedRead(action))
      },
      (state, { payload }) => {
        state.session = { status: 'failed', user: null, error: payload }
        Object.assign(state, emptyAdminData)
      },
    )
  },
})

export const store = configureStore({ reducer: { auth: authReducer, admin: adminSlice.reducer } })

connectSessionEvents({
  received: (user) => {
    if (store.getState().auth.operation !== 'restore') store.dispatch(authReceived(user))
  },
  ended: () => store.dispatch(authEnded()),
})
