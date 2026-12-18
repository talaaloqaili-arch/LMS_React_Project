import { client } from '../../auth/api'

export async function startCheckout(course) {
  const response = await client.post(`/v1/courses/${course}/checkout`)
  return response.data.data
}
