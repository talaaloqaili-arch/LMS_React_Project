import { api } from '../api.js'

// The 4 requests of the AI. The frontend never talks to Gemini directly: our backend does, so the key stays secret.

// The AI is slow sometimes, so we wait up to 90 seconds
const ask = async (url, body) => (await api.post(url, body, { timeout: 90000 })).data

// Test editor: gives a list of questions
export const writeQuestions = async (courseId, options) => (await ask(`/instructor/ai/courses/${courseId}/questions`, options)).questions

// Grading: gives a list of grades [{ question_id, points, feedback }]
export const suggestGrades = async (attemptId) => (await ask(`/instructor/ai/attempts/${attemptId}/grades`)).grades

// Insights and dashboard: gives a list of findings [{ title, finding, action }]
export const explainInsights = async () => (await ask('/insights/explain')).findings

// Course player: gives the answer as text. history is the last messages [{ role: 'user' or 'model', text }]
export const askAssistant = async (courseId, message, history) => (await ask(`/v1/courses/${courseId}/assistant`, { message, history })).answer
