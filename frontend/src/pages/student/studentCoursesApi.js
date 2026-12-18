import { store } from '../../store'
import { completeLesson, enrollInCourse } from '../../store/coursesSlice'
import { useCourseData } from '../../store/useCourseData'

// The data of the student pages is in Redux: store/coursesSlice.js
export function useStudentResource(path) {
  return useCourseData(path)
}

// Runs a Redux request. The pages read the error with readError, so it keeps the shape of an axios error.
async function send(request) {
  try {
    return await store.dispatch(request).unwrap()
  } catch (error) {
    throw Object.assign(new Error(error.message), { response: error.status ? error : undefined })
  }
}

export async function joinFreeCourse(id) {
  await send(enrollInCourse(id))
}

export function coursePrice(course) {
  if (course.price_minor === 0) return 'Free'
  return new Intl.NumberFormat('en', { style: 'currency', currency: course.currency })
    .format(course.price_minor / 100)
}

export async function finishLesson(course, lesson) {
  const response = await send(completeLesson({ courseId: course, lessonId: lesson }))
  return response.data
}

export function useCoursePlayer(id) {
  return useStudentResource(id ? `/v1/courses/${id}/player` : null)
}

export function useLesson(courseId, lessonId) {
  return useStudentResource(`/v1/courses/${courseId}/lessons/${lessonId}`)
}
