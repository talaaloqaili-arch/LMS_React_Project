import axios from 'axios'

// The only file that talks to the backend. Every page uses it:
//   const { data } = await api.get('/v1/courses')
//   await api.post('/instructor/courses', course)
// auth/session.js adds the token of the user to every request.
export const api = axios.create({ baseURL: '/api', headers: { Accept: 'application/json' }, timeout: 15000 })

// Changes an axios error into a simple object that a page can show: { message, errors, status }
// errors has one message for each wrong input: { email: 'This email is already used.' }
export function readError(error) {
  const status = error.response?.status ?? 0
  const data = error.response?.data

  const errors = {}
  for (const field in data?.errors) errors[field] = data.errors[field][0]

  let message = Object.values(errors)[0] ?? data?.message ?? 'Something went wrong. Try again.'
  if (status === 0) message = 'Cannot reach the server. Check that the backend is running.'
  if (status === 404) message = 'This page is not available.'
  if (status === 429) message = 'Too many tries. Wait a minute and try again.'
  if (status === 500) message = 'Something went wrong on the server. Try again.'

  return { message, errors, status }
}
