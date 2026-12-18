import { useStudentResource } from './studentCoursesApi'

export function useStudentAchievements() {
  return useStudentResource('/v1/student/achievements')
}
