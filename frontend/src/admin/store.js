import { configureStore, createAsyncThunk, createSlice } from '@reduxjs/toolkit'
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

const emptyUsers = { status: 'idle', data: null, error: null, query: null }

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    session: { status: 'idle', user: null, error: null },
    dashboard: { status: 'idle', data: null, error: null },
    users: emptyUsers,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadAdminSession.pending, (state) => {
        state.session = { status: 'loading', user: null, error: null }
        state.dashboard = { status: 'idle', data: null, error: null }
        state.users = emptyUsers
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
      .addCase(loadAdminUsers.pending, (state, { meta }) => {
        state.users = { status: 'loading', data: null, error: null, query: meta.arg, requestId: meta.requestId }
      })
      .addCase(loadAdminUsers.fulfilled, (state, { payload, meta }) => {
        if (state.users.requestId === meta.requestId) {
          state.users = { status: 'ready', data: payload, error: null, query: meta.arg }
        }
      })
      .addCase(loadAdminUsers.rejected, (state, { payload, meta }) => {
        if (state.users.requestId === meta.requestId) {
          state.users = { status: meta.aborted ? 'idle' : 'failed', data: null, error: payload, query: meta.arg }
        }
      })
  },
})

export const store = configureStore({ reducer: { admin: adminSlice.reducer } })
