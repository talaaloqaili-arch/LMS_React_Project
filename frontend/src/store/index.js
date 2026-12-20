import { configureStore } from '@reduxjs/toolkit'
import auth from '../auth/authSlice.js'
import data from './dataSlice.js'

// The Redux store of the whole website:
//   state.auth: who is logged in
//   state.data: what came from the backend
export const store = configureStore({ reducer: { auth, data } })
