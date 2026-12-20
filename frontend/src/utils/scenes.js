// The color and the 3D picture at the top of each page. The styles are in styles/theme.css.
const SCENES = [
  ['/courses', 'catalog'],
  ['/payment', 'catalog'],
  ['/instructors', 'instructor'],
  ['/my-courses', 'learner'],
  ['/account', 'learner'],
  ['/progress', 'quiz'],
  ['/achievements', 'badges'],
  ['/instructor/courses', 'products'],
  ['/instructor/students', 'crew'],
  ['/instructor/questions', 'customers'],
  ['/instructor', 'instructor'],
  ['/admin/users', 'people'],
  ['/admin/reviews', 'insights'],
  ['/admin', 'admin'],
  ['/insights', 'insights'],
]

export const sceneOf = (path) => SCENES.find(([start]) => path === start || path.startsWith(`${start}/`))?.[1]
