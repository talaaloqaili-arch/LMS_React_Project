import axios from 'axios'
import { useEffect, useState } from 'react'

export const instructorApi = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { Accept: 'application/json' },
  timeout: 15000,
})

export function apiErrorMessage(error) {
  const status = error.response?.status
  if (status === 401) return 'Sign in with an instructor account to continue.'
  if (status === 403) return 'This page requires an active instructor account.'
  if (status === 404) return 'The requested page or record could not be found.'
  if (status >= 500) return 'A server error occurred. Please try again later.'

  const validationMessage = Object.values(error.response?.data?.errors || {}).flat()[0]
  return validationMessage || error.response?.data?.message || 'Could not reach the server. Try again.'
}

export function useApiResource(path, { api = instructorApi, errorMessage = apiErrorMessage } = {}) {
  const [state, setState] = useState({ key: null, data: null, error: '' })
  const [version, setVersion] = useState(0)
  const key = path ? `${path}:${version}` : null

  useEffect(() => {
    if (!path) {
      return undefined
    }

    const controller = new AbortController()

    api.get(path, { signal: controller.signal })
      .then(({ data }) => setState({ key, data, error: '' }))
      .catch((error) => {
        if (!controller.signal.aborted) {
          setState({ key, data: null, error: errorMessage(error) })
        }
      })

    return () => controller.abort()
  }, [api, errorMessage, key, path])

  const current = state.key === key
  return {
    data: current ? state.data : null,
    loading: Boolean(path) && !current,
    error: current ? state.error : '',
    reload: () => setVersion((currentVersion) => currentVersion + 1),
  }
}
