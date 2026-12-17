import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { client, readError, refreshSession } from './api.js'

// A thunk that always fails with a readable error: { message, errors, status }
const createRequest = (name, send) =>
  createAsyncThunk(`auth/${name}`, async (form, { rejectWithValue }) => {
    try {
      return await send(form)
    } catch (error) {
      return rejectWithValue(readError(error))
    }
  })

const post = async (url, data, config) => (await client.post(url, data, config)).data

const signIn = ({ email, password }) => post('/login', { email, password }, { headers: { 'X-Refresh-Cookie': '1' } })

export const login = createRequest('login', signIn)
export const logout = createRequest('logout', () => post('/logout'))

// A student goes in directly. An instructor waits for the admin, so he gets no session (null).
export const register = createRequest('register', async ({ headline, bio, ...form }) => {
  const isInstructor = form.role === 'instructor'
  await post('/register', isInstructor ? { ...form, headline, bio } : form)
  return isInstructor ? null : signIn(form)
})

// Runs once when the site opens: the cookie brings the user back
export const restoreSession = createRequest('restore', refreshSession)

export const forgotPassword = createRequest('forgotPassword', (form) => post('/forgot-password', form))
export const resetPassword = createRequest('resetPassword', (form) => post('/reset-password', form))

const openSession = (state, { payload }) => {
  state.ready = true
  if (!payload) return
  state.token = payload.access_token
  state.user = payload.user
}
const closeSession = (state) => {
  state.ready = true
  state.token = null
  state.user = null
}

const authSlice = createSlice({
  name: 'auth',
  // ready: we know if there is a user or not
  initialState: { token: null, user: null, ready: false },
  reducers: {
    sessionRefreshed: openSession,
    sessionEnded: closeSession,
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.fulfilled, openSession)
      .addCase(register.fulfilled, openSession)
      .addCase(restoreSession.fulfilled, openSession)
      .addCase(restoreSession.rejected, closeSession)
      .addCase(logout.fulfilled, closeSession)
      .addCase(logout.rejected, closeSession)
  },
})

export const { sessionEnded } = authSlice.actions
export default authSlice.reducer
