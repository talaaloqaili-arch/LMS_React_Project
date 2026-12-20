import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { api } from '../api.js'

// What came from the backend. The key is the address:
//   { '/v1/courses': { data: [...], loading: false, error: '' } }
// The pages do not use this file directly. They use useData.js.

export const loadData = createAsyncThunk('data/load', async (url, { rejectWithValue }) => {
  try {
    const response = await api.get(url)
    return response.data
  } catch (error) {
    return rejectWithValue(error.message)
  }
})

const dataSlice = createSlice({
  name: 'data',
  initialState: {},
  reducers: {
    removeData: (state, action) => {
      delete state[action.payload]
    },
  },
  // Every request has 3 steps. action.meta.arg is the address.
  extraReducers: (builder) => {
    builder
      // 1. The request started. If the page already has data, it stays on the screen.
      .addCase(loadData.pending, (state, action) => {
        const old = state[action.meta.arg]
        if (!old?.data) state[action.meta.arg] = { data: null, loading: true, error: '' }
      })
      // 2. The data came
      .addCase(loadData.fulfilled, (state, action) => {
        if (state[action.meta.arg]) state[action.meta.arg] = { data: action.payload, loading: false, error: '' }
      })
      // 3. The request failed
      .addCase(loadData.rejected, (state, action) => {
        const page = state[action.meta.arg]
        if (page && !page.data) state[action.meta.arg] = { data: null, loading: false, error: action.payload }
      })
  },
})

export const { removeData } = dataSlice.actions
export default dataSlice.reducer
