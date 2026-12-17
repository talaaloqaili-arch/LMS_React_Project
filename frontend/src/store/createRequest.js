import { createAsyncThunk } from '@reduxjs/toolkit'
import { readError } from '../auth/api.js'

// A thunk that always fails with a readable error: { message, errors, status }
export const createRequest = (name, send) =>
  createAsyncThunk(name, async (arg, { rejectWithValue }) => {
    try {
      return await send(arg)
    } catch (error) {
      return rejectWithValue(readError(error))
    }
  })
