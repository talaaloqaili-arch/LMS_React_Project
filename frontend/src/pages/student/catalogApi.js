export async function loadCatalog(filters, page) {
  const query = new URLSearchParams({ page: String(page) })

  for (const [name, value] of Object.entries(filters)) {
    if (value) query.set(name, value)
  }

  const response = await fetch(`/api/v1/courses?${query}`, {
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) throw new Error('Could not load courses. Please try again.')
  return response.json()
}

export async function loadCategories() {
  const response = await fetch('/api/v1/catalog/categories', {
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) throw new Error('Could not load categories. Please try again.')
  const result = await response.json()
  return result.data
}

export const emptyFilters = { category: '', level: '', price: '' }

export async function loadInitialCatalog() {
  const [courses, categories] = await Promise.allSettled([
    loadCatalog(emptyFilters, 1),
    loadCategories(),
  ])

  return {
    results: courses.status === 'fulfilled' ? courses.value : null,
    categories: categories.status === 'fulfilled' ? categories.value : null,
    error: courses.status === 'rejected' ? 'Could not load courses. Please try again.' : '',
  }
}
