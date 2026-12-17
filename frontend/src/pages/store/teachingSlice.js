import { createSlice } from '@reduxjs/toolkit'
import client from '../api/client'
import { createRequest, emptyPart, trackLoad } from './helpers'

// Instructor data
export const loadTeachingDashboard = createRequest('teaching/dashboard', () => client.get('/instructor/dashboard'))
export const loadStudents = createRequest('teaching/students', () => client.get('/instructor/students'))
export const loadTeachingCourses = createRequest('teaching/courses', () => client.get('/instructor/courses'))
export const loadTeachingCourse = createRequest('teaching/course', (id) => client.get(`/instructor/courses/${id}`))

// Files can only be sent with POST, so an update says _method=PUT
const toFormData = (values, isUpdate) => {
  const form = new FormData()
  if (isUpdate) form.append('_method', 'PUT')
  for (const [key, value] of Object.entries(values)) {
    if (value !== null && value !== undefined) form.append(key, value)
  }
  return form
}

export const saveCourse = createRequest('teaching/saveCourse', ({ id, ...values }) =>
  client.post(id ? `/instructor/courses/${id}` : '/instructor/courses', toFormData(values, Boolean(id))),
)
export const publishCourse = createRequest('teaching/publish', ({ id, isPublished }) =>
  client.patch(`/instructor/courses/${id}/publish`, { is_published: isPublished }),
)
export const deleteCourse = createRequest('teaching/deleteCourse', (id) => client.delete(`/instructor/courses/${id}`))

export const saveLesson = createRequest('teaching/saveLesson', ({ id, courseId, ...values }) =>
  client.post(id ? `/instructor/lessons/${id}` : `/instructor/courses/${courseId}/lessons`, toFormData(values, Boolean(id))),
)
export const deleteLesson = createRequest('teaching/deleteLesson', (id) => client.delete(`/instructor/lessons/${id}`))
export const reorderLessons = createRequest('teaching/reorder', ({ courseId, ids }) =>
  client.patch(`/instructor/courses/${courseId}/lessons/order`, { lessons: ids }),
)

export const loadQuizForEdit = createRequest('teaching/quiz', (id) => client.get(`/instructor/quizzes/${id}`))
export const saveQuiz = createRequest('teaching/saveQuiz', ({ id, courseId, ...values }) =>
  id ? client.put(`/instructor/quizzes/${id}`, values) : client.post(`/instructor/courses/${courseId}/quizzes`, values),
)
export const deleteQuiz = createRequest('teaching/deleteQuiz', (id) => client.delete(`/instructor/quizzes/${id}`))
export const generateQuestions = createRequest('teaching/generate', ({ courseId, ...values }) =>
  client.post(`/instructor/courses/${courseId}/quizzes/generate`, values),
)

export const loadGrading = createRequest('teaching/grading', () => client.get('/instructor/grading'))
export const suggestGrades = createRequest('teaching/suggest', (attemptId) =>
  client.post(`/instructor/grading/${attemptId}/suggest`),
)
export const saveGrades = createRequest('teaching/saveGrades', ({ attemptId, grades }) =>
  client.post(`/instructor/grading/${attemptId}`, { grades }),
)

const teachingSlice = createSlice({
  name: 'teaching',
  initialState: {
    dashboard: emptyPart,
    students: emptyPart,
    courses: emptyPart,
    course: emptyPart,
    quiz: emptyPart,
    grading: emptyPart,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(saveCourse.fulfilled, (state, action) => {
        state.course = { ...emptyPart, data: action.payload, status: 'ready', arg: String(action.payload.course.id) }
      })
      .addCase(publishCourse.fulfilled, (state, action) => {
        state.course.data = action.payload
      })
      .addCase(deleteCourse.fulfilled, (state, action) => {
        if (state.courses.data) state.courses.data = state.courses.data.filter((c) => c.id !== action.meta.arg)
      })
      .addCase(saveLesson.fulfilled, (state, action) => {
        const lessons = state.course.data?.lessons
        if (!lessons) return
        const index = lessons.findIndex((l) => l.id === action.payload.id)
        if (index === -1) lessons.push(action.payload)
        else lessons[index] = action.payload
      })
      .addCase(deleteLesson.fulfilled, (state, action) => {
        state.course.data.lessons = state.course.data.lessons.filter((l) => l.id !== action.meta.arg)
      })
      .addCase(reorderLessons.pending, (state, action) => {
        // Move it on the screen first, the server saves it after
        const { ids } = action.meta.arg
        state.course.data.lessons.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
      })
      .addCase(deleteQuiz.fulfilled, (state, action) => {
        state.course.data.quizzes = state.course.data.quizzes.filter((q) => q.id !== action.meta.arg)
      })
      .addCase(suggestGrades.fulfilled, (state, action) => {
        state.grading.data = state.grading.data.map((a) => (a.id === action.payload.id ? action.payload : a))
      })
      .addCase(saveGrades.fulfilled, (state, action) => {
        state.grading.data = state.grading.data.filter((a) => a.id !== action.payload.id)
      })
    trackLoad(builder, loadTeachingDashboard, 'dashboard')
    trackLoad(builder, loadStudents, 'students')
    trackLoad(builder, loadTeachingCourses, 'courses')
    trackLoad(builder, loadTeachingCourse, 'course')
    trackLoad(builder, loadQuizForEdit, 'quiz')
    trackLoad(builder, loadGrading, 'grading')
  },
})

export default teachingSlice.reducer
