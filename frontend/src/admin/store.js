import { configureStore, createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { adminApi, readApiError } from './api.js'

function createAdminLoad(action, resource) {
  return createAsyncThunk(
    `admin/${action}`,
    async (_, { rejectWithValue, signal }) => {
      try {
        const response = await adminApi.get(`/admin/${resource}`, { signal })
        return response.data
      } catch (error) {
        return rejectWithValue(readApiError(error))
      }
    },
    {
      condition: (_, { getState }) => getState().admin[resource].status !== 'loading',
    },
  )
}

export const loadAdminSession = createAdminLoad('loadSession', 'session')
export const loadAdminDashboard = createAdminLoad('loadDashboard', 'dashboard')

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    session: { status: 'idle', user: null, error: null },
    dashboard: { status: 'idle', data: null, error: null },
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadAdminSession.pending, (state) => {
        state.session = { status: 'loading', user: null, error: null }
        state.dashboard = { status: 'idle', data: null, error: null }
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
  },
})

export const store = configureStore({ reducer: { admin: adminSlice.reducer } })
