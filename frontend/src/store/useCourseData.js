import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { courseDataClosed, loadCourseData, refreshCourseData } from './coursesSlice.js'

// Loads course data into Redux: const { data, loading, error, reload, refresh } = useCourseData('/v1/courses')
// reload shows the loading again. refresh changes the data without it.
// The data leaves the store with the page, so the next page never shows old data.
export function useCourseData(path) {
  const dispatch = useDispatch()
  const [version, setVersion] = useState(0)
  const page = useSelector((state) => (path ? state.courses.pages[path] : undefined))

  useEffect(() => {
    if (!path) return undefined
    const request = dispatch(loadCourseData(path))
    return () => {
      request.abort()
      dispatch(courseDataClosed(path))
    }
  }, [dispatch, path, version])

  const done = page?.status === 'ready' || page?.status === 'failed'
  return {
    data: page?.data ?? null,
    loading: Boolean(path) && !done,
    error: page?.error ?? '',
    reload: () => setVersion((old) => old + 1),
    refresh: () => dispatch(refreshCourseData(path)),
  }
}
