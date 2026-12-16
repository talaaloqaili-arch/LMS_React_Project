import axios from 'axios'

export const adminApi = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { Accept: 'application/json' },
  timeout: 15000,
})

export function readApiError(error) {
  return {
    status: error.response?.status ?? 0,
    message: error.response?.data?.message ?? 'Could not reach the server. Try again.',
  }
}
