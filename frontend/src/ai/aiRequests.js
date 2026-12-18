import { client } from '../auth/api.js'
import { createRequest } from '../store/createRequest.js'

// The AI can take more than a minute when the first models are busy
const ask = async (url, data) => (await client.post(url, data, { timeout: 90000 })).data

// Quiz editor. It gives questions: [{ type, text, options, correct_option, model_answer, points }]
export const writeQuestions = createRequest('ai/questions', async ({ courseId, lessonIds, types, count, level }) =>
  (await ask(`/instructor/ai/courses/${courseId}/questions`, { lesson_ids: lessonIds, types, count, level })).questions,
)

// Grading. It gives grades: [{ question_id, points, feedback }]
export const suggestGrades = createRequest('ai/grades', async (attemptId) =>
  (await ask(`/instructor/ai/attempts/${attemptId}/grades`)).grades,
)

// Insights. It gives findings: [{ title, finding, action }]
export const explainInsights = createRequest('ai/insights', async () => (await ask('/insights/explain')).findings)

// Course player. It gives the answer as text. history: [{ role: 'user' or 'model', text }]
export const askAssistant = createRequest('ai/assistant', async ({ courseId, message, history }) =>
  (await ask(`/v1/courses/${courseId}/assistant`, { message, history })).answer,
)
