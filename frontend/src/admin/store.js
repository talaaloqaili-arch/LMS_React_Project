import { configureStore, createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { adminApi, readApiError } from './api.js'

export const loadAdminSession = createAsyncThunk(
  'admin/loadSession',
  async (_, { rejectWithValue, signal }) => {
    try {
      const response = await adminApi.get('/admin/session', { signal })
      return response.data
    } catch (error) {
      return rejectWithValue(readApiError(error))
    }
  },
  {
    condition: (_, { getState }) => getState().admin.session.status !== 'loading',
  },
)

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    session: { status: 'idle', user: null, error: null },
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadAdminSession.pending, (state) => {
        state.session = { status: 'loading', user: null, error: null }
      })
      .addCase(loadAdminSession.fulfilled, (state, { payload }) => {
        state.session = { status: 'ready', user: payload, error: null }
      })
      .addCase(loadAdminSession.rejected, (state, { payload }) => {
        state.session = { status: 'failed', user: null, error: payload }
      })
  },
})

export const store = configureStore({ reducer: { admin: adminSlice.reducer } })
