import axios from 'axios'

export const adminApi = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { Accept: 'application/json' },
  timeout: 15000,
})

adminApi.interceptors.response.use((response) => {
  if (response.status === 204) return response

  if (!response.data || typeof response.data !== 'object' || Array.isArray(response.data)
    || !response.headers['content-type']?.includes('json')) {
    throw new Error('The API returned an unexpected response.')
  }

  return response
})

export function readApiError(error) {
  return {
    status: error.response?.status ?? 0,
    message: error.response?.data?.message ?? 'Could not reach the server. Try again.',
  }
}
