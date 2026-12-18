import { configureStore } from '@reduxjs/toolkit'
import { adminApi } from '../admin/api.js'
import { attachSession, connectStore } from '../auth/api.js'
import auth from '../auth/authSlice.js'
import { instructorApi } from '../instructor/instructorApi.js'
import courses from './coursesSlice.js'

// Add the slices of the other pages here
export const store = configureStore({ reducer: { auth, courses } })

connectStore(store)
// The admin and instructor pages have their own axios, so give them the token too
attachSession(adminApi)
attachSession(instructorApi)
