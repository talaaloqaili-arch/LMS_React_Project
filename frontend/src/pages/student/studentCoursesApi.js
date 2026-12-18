import { client, readError } from '../../auth/api'
import { useApiResource } from '../../instructor/instructorApi'

function studentError(error) {
  return error.response?.status === 404 ? 'This course is unavailable.' : readError(error).message
}

export function useStudentResource(path) {
  return useApiResource(path, { api: client, errorMessage: studentError })
}

export async function joinFreeCourse(id) {
  await client.post(`/v1/courses/${id}/enroll`)
}

export function coursePrice(course) {
  if (course.price_minor === 0) return 'Free'
  return new Intl.NumberFormat('en', { style: 'currency', currency: course.currency })
    .format(course.price_minor / 100)
}

export async function finishLesson(course, lesson) {
  const response = await client.put(`/v1/courses/${course}/lessons/${lesson}/progress`)
  return response.data.data
}

export function useCoursePlayer(id) {
  return useStudentResource(id ? `/v1/courses/${id}/player` : null)
}

export function useLesson(courseId, lessonId) {
  return useStudentResource(`/v1/courses/${courseId}/lessons/${lessonId}`)
}
