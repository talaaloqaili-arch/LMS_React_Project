import { configureStore, createAsyncThunk, createSlice, isRejected } from '@reduxjs/toolkit'
import { adminApi, readApiError } from './api.js'

function createAdminRequest(action, request, options) {
  return createAsyncThunk(
    `admin/${action}`,
    async (input, { rejectWithValue, signal }) => {
      try {
        const response = await request(input, signal)
        return response.data
      } catch (error) {
        return rejectWithValue(readApiError(error))
      }
    },
    options,
  )
}

function createAdminLoad(action, resource) {
  return createAdminRequest(action, (_, signal) => adminApi.get(`/admin/${resource}`, { signal }), {
    condition: (_, { getState }) => getState().admin[resource].status !== 'loading',
  })
}

export const loadAdminSession = createAdminLoad('loadSession', 'session')
export const loadAdminDashboard = createAdminLoad('loadDashboard', 'dashboard')
export const loadAdminUsers = createAdminRequest('loadUsers', (params, signal) => adminApi.get('/admin/users', { params, signal }))
export const updateAdminUserStatus = createAdminRequest('updateUserStatus', ({ id, action }, signal) =>
  adminApi.patch(`/admin/users/${id}/status`, { action }, { signal }),
)
export const deleteAdminUser = createAdminRequest('deleteUser', (id, signal) => adminApi.delete(`/admin/users/${id}`, { signal }))
export const loadInstructorApplications = createAdminRequest('loadApprovals', (page, signal) =>
  adminApi.get('/admin/approvals', { params: { page }, signal }),
)
export const decideInstructorApplication = createAdminRequest('decideApproval', ({ id, decision }, signal) =>
  adminApi.patch(`/admin/approvals/${id}`, { decision }, { signal }),
)
export const loadAdminReports = createAdminRequest('loadReports', (params, signal) => adminApi.get('/admin/reports', { params, signal }))
export const loadAdminInsights = createAdminRequest('loadInsights', (_, signal) => adminApi.get('/insights', { signal }))

const emptyDashboard = { status: 'idle', data: null, error: null }
const emptyList = { ...emptyDashboard, query: null }
const emptyAdminData = {
  dashboard: emptyDashboard,
  users: emptyList,
  approvals: emptyList,
  reports: emptyList,
  insights: emptyList,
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
  initialState: {
    session: { status: 'idle', user: null, error: null },
    ...emptyAdminData,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadAdminSession.pending, (state) => {
        state.session = { status: 'loading', user: null, error: null }
        Object.assign(state, emptyAdminData)
      })
      .addCase(loadAdminSession.fulfilled, (state, { payload }) => {
        state.session = { status: 'ready', user: payload, error: null }
      })
      .addCase(loadAdminSession.rejected, (state, { payload }) => {
        state.session = { status: 'failed', user: null, error: payload }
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

export const store = configureStore({ reducer: { admin: adminSlice.reducer } })
