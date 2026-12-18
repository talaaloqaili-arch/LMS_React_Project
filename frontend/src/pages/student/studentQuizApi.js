import { client, readError } from '../../auth/api'
import { useApiResource } from '../../instructor/instructorApi'

function quizError(error) {
  if (error.response?.status === 404) return 'This quiz or attempt is unavailable.'
  return readError(error).message
}

function useQuizResource(path, id) {
  const valid = /^[1-9]\d*$/.test(id)
  const state = useApiResource(valid ? path : null, { api: client, errorMessage: quizError })
  return { ...state, data: state.data?.data, error: valid ? state.error : 'Invalid link.' }
}

export function useCourseQuizzes(courseId) {
  return useQuizResource(`/v1/courses/${courseId}/quizzes`, courseId)
}

export function useQuiz(quizId) {
  return useQuizResource(`/v1/quizzes/${quizId}`, quizId)
}

export function useQuizHistory(quizId) {
  return useQuizResource(`/v1/quizzes/${quizId}/attempts`, quizId)
}

export function useQuizResult(attemptId) {
  return useQuizResource(`/v1/attempts/${attemptId}`, attemptId)
}

export async function submitQuiz(quizId, answers) {
  const { data } = await client.post(`/v1/quizzes/${quizId}/submit`, { answers })
  return data.data
}
