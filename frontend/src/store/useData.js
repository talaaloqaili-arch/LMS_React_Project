import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { loadData, removeData } from './dataSlice.js'

// Every page gets its data with this hook:
//   const { data, loading, error, reload, refresh } = useData('/instructor/students')
// When the address changes (a filter or a page number), it loads the new data.
export function useData(url) {
  const dispatch = useDispatch()
  const page = useSelector((state) => state.data[url])

  useEffect(() => {
    if (!url) return
    dispatch(loadData(url))
    // When the user leaves the page, its data leaves Redux. So the next visit always shows new data.
    return () => {
      dispatch(removeData(url))
    }
  }, [dispatch, url])

  return {
    data: page?.data ?? null,
    loading: url ? (page?.loading ?? true) : false,
    error: page?.error ?? '',
    // Gets the data again without hiding the page
    refresh: () => dispatch(loadData(url)),
    // Starts again: shows "loading", then the data
    reload: () => {
      dispatch(removeData(url))
      dispatch(loadData(url))
    },
  }
}
