export const SITE_NAME = 'Floor Ready'

// First page of each role after the login
const HOMES = { admin: '/admin', instructor: '/instructor', student: '/my-courses' }
export const homeOf = (user) => (user ? HOMES[user.role] : '/login')
