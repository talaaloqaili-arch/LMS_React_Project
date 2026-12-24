// The color and the 3D picture at the top of each page. The styles are in styles/theme.css.
const SCENES = [
  ['/courses', 'catalog'],
  ['/my-courses', 'learner'],
  ['/account', 'learner'],
  ['/progress', 'quiz'],
  ['/achievements', 'badges'],
  ['/admin/courses', 'products'],
  ['/admin/students', 'crew'],
  ['/admin/grading', 'instructor'],
  ['/admin/questions', 'customers'],
  ['/admin/users', 'people'],
  ['/admin/insights', 'insights'],
  ['/admin', 'admin'],
]

export const sceneOf = (path) => SCENES.find(([start]) => path === start || path.startsWith(`${start}/`))?.[1]
