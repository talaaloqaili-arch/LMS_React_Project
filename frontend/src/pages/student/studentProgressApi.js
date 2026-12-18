import { useStudentResource } from './studentCoursesApi'

export function useStudentProgress() {
  return useStudentResource('/v1/student/progress')
}
