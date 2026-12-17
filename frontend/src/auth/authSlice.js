import { createSlice } from '@reduxjs/toolkit'
import { api, clearSession, login, readApiError, refreshSession, requireJson, requireUser, revokeSession } from '../api/client.js'

const initialState = { status: 'idle', user: null, operation: null, error: null, revision: 0 }
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    started(state, { payload }) {
      state.operation = payload
      state.error = null
      if (payload === 'restore') state.status = 'restoring'
    },
    received(state, { payload }) {
      if (state.user?.id !== payload.id || state.user.role !== payload.role) state.revision += 1
      state.user = payload
      state.status = 'authenticated'
    },
    finished(state) {
      state.operation = null
    },
    failed(state, { payload }) {
      if (state.operation === 'restore') state.status = 'unavailable'
      state.error = payload
      state.operation = null
    },
    ended(state) {
      return { ...initialState, status: 'guest', revision: state.revision + 1 }
    },
  },
})

export const authReducer = authSlice.reducer
export const { received: authReceived, ended: authEnded } = authSlice.actions
const { started, finished, failed } = authSlice.actions

export const restoreAuth = () => async (dispatch, getState) => {
  if (!['idle', 'unavailable'].includes(getState().auth.status)) return
  dispatch(started('restore'))
  try {
    if (!await refreshSession()) {
      dispatch(authEnded())
      return
    }
    const user = requireUser(requireJson(await api.get('/user')))
    dispatch(authReceived(user))
    dispatch(finished())
  } catch (error) {
    if (getState().auth.operation !== 'restore') return
    if (error.response?.status === 403) clearSession()
    else dispatch(failed(readApiError(error)))
  }
}

// The thunk closure keeps raw credentials out of Redux actions.
export const logIn = (credentials) => async (dispatch, getState) => {
  if (getState().auth.status !== 'guest' || getState().auth.operation) return false
  dispatch(started('login'))
  try {
    dispatch(authReceived(await login(credentials)))
    dispatch(finished())
    return true
  } catch (error) {
    dispatch(failed(readApiError(error)))
    return false
  }
}

export const logOut = () => async (dispatch, getState) => {
  if (getState().auth.status !== 'authenticated' || getState().auth.operation) return false
  dispatch(started('logout'))
  try {
    await revokeSession()
    return true
  } catch (error) {
    if (getState().auth.status === 'guest') return true
    dispatch(failed(readApiError(error)))
    return false
  }
}
