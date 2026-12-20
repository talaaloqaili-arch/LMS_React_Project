import { createSlice } from '@reduxjs/toolkit'

// Who is logged in. Every page can read it: useSelector((state) => state.auth.user)
const authSlice = createSlice({
  name: 'auth',
  // ready: true when we know if there is a user or not
  initialState: { user: null, token: null, ready: false },
  reducers: {
    sessionOpened: (state, action) => {
      state.user = action.payload.user
      state.token = action.payload.access_token
      state.ready = true
    },
    userChanged: (state, action) => {
      state.user = action.payload
    },
    sessionClosed: (state) => {
      state.user = null
      state.token = null
      state.ready = true
    },
  },
})

export const { sessionOpened, userChanged, sessionClosed } = authSlice.actions
export default authSlice.reducer
