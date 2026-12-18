import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { client, readError } from '../auth/api.js'
import { apiErrorMessage, instructorApi } from '../instructor/instructorApi.js'

// Everything about the courses: the catalog, the details, joining, the progress, the reviews, the Q&A board, and editing.

const isTeaching = (path) => path.startsWith('/instructor')

// An error that Redux can save: { message, status, data }
function readable(error, path) {
  const { status, data } = error.response ?? {}
  let message = isTeaching(path) ? apiErrorMessage(error) : readError(error).message
  if (status === 404 && !isTeaching(path)) message = 'This course is unavailable.'
  return { message, status, data }
}

// A thunk that sends one request. makeRequest gives { method, path, data } from the argument of the thunk.
const createCourseRequest = (name, makeRequest) =>
  createAsyncThunk(`courses/${name}`, async (arg, { rejectWithValue, signal }) => {
    const { method = 'get', path, data } = makeRequest(arg)
    const api = isTeaching(path) ? instructorApi : client
    try {
      return (await api.request({ method, url: path, data, signal })).data
    } catch (error) {
      return rejectWithValue(readable(error, path))
    }
  })

// Read: any page of data, like /v1/courses, /v1/courses/3 or /instructor/courses
export const loadCourseData = createCourseRequest('load', (path) => ({ path }))
// Reads the same page again, and the old data stays on the screen until the new data comes
export const refreshCourseData = createCourseRequest('refresh', (path) => ({ path }))
// List with filters
export const filterCourses = createCourseRequest('filter', ({ filters, page }) => {
  const query = new URLSearchParams({ page: String(page) })
  for (const [name, value] of Object.entries(filters)) if (value) query.set(name, value)
  return { path: `/v1/courses?${query}` }
})
// Student
export const enrollInCourse = createCourseRequest('enroll', (id) => ({ method: 'post', path: `/v1/courses/${id}/enroll` }))
export const completeLesson = createCourseRequest('completeLesson', ({ courseId, lessonId }) => ({
  method: 'put', path: `/v1/courses/${courseId}/lessons/${lessonId}/progress`,
}))
// target: 'courses' or 'instructors'
export const saveReview = createCourseRequest('saveReview', ({ target, id, rating, comment }) => ({
  method: 'put', path: `/v1/${target}/${id}/review`, data: { rating, comment },
}))
// A question, or an answer when it has a parentId
export const sendPost = createCourseRequest('sendPost', ({ courseId, parentId, body }) => ({
  method: 'post', path: `/v1/courses/${courseId}/board`, data: { parent_id: parentId, body },
}))
// Instructor. body is a FormData, because it can have an image.
export const saveCourse = createCourseRequest('save', ({ id, body }) => ({
  method: 'post', path: id ? `/instructor/courses/${id}` : '/instructor/courses', data: body,
}))
export const publishCourse = createCourseRequest('publish', ({ id, isPublished }) => ({
  method: 'patch', path: `/instructor/courses/${id}/publish`, data: { is_published: isPublished },
}))
export const deleteCourse = createCourseRequest('delete', (id) => ({ method: 'delete', path: `/instructor/courses/${id}` }))

const coursesSlice = createSlice({
  name: 'courses',
  // pages: { '/v1/courses/3': { status: 'loading' | 'ready' | 'failed', data, error, requestId } }
  initialState: { pages: {} },
  reducers: {
    courseDataClosed: (state, { payload: path }) => {
      delete state.pages[path]
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadCourseData.pending, (state, { meta }) => {
        state.pages[meta.arg] = { status: 'loading', data: null, error: '', requestId: meta.requestId }
      })
      .addCase(loadCourseData.fulfilled, (state, { meta, payload }) => {
        const page = state.pages[meta.arg]
        if (page?.requestId === meta.requestId) Object.assign(page, { status: 'ready', data: payload })
      })
      .addCase(loadCourseData.rejected, (state, { meta, payload }) => {
        const page = state.pages[meta.arg]
        if (page?.requestId === meta.requestId) Object.assign(page, { status: 'failed', error: payload?.message ?? 'Something went wrong. Try again.' })
      })
      .addCase(refreshCourseData.fulfilled, (state, { meta, payload }) => {
        const page = state.pages[meta.arg]
        if (page?.status === 'ready') page.data = payload
      })
      // The open pages change without loading them again
      .addCase(enrollInCourse.fulfilled, (state, { meta }) => {
        const details = state.pages[`/v1/courses/${meta.arg}`]?.data?.data
        if (details) details.is_enrolled = true
      })
      .addCase(completeLesson.fulfilled, (state, { meta, payload }) => {
        const player = state.pages[`/v1/courses/${meta.arg.courseId}/player`]?.data?.data
        if (player) Object.assign(player, payload.data)
      })
  },
})

export const { courseDataClosed } = coursesSlice.actions
export default coursesSlice.reducer
