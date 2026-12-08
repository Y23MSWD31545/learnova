/**
 * api.js — Learnova AI API utility
 *
 * Centralised service layer for all Spring Boot backend calls.
 * Uses the native `fetch` API (no extra dependencies needed).
 *
 * Backend base URL: http://localhost:8080
 * CORS allowed origin: http://localhost:5173 (Vite dev server)
 *
 * Functions exported:
 *   registerUser(data)                     → POST /api/auth/register
 *   loginUser(data)                        → POST /api/auth/login
 *   getAssessments()                       → GET  /api/assessments
 *   getQuestionsBySkill(skillId)           → GET  /api/questions/skill/{skillId}
 *   startAttempt(studentId, assessmentId)  → POST /api/attempts/start
 *   submitAnswer(params)                   → POST /api/answers
 *   completeAttempt(attemptId)             → PUT  /api/attempts/{attemptId}/complete
 *   getStudentAttempts(studentId)          → GET  /api/attempts/student/{studentId}
 */

const BASE_URL = 'http://localhost:8080'

/**
 * Internal helper — sends a JSON POST request to the given endpoint.
 *
 * @param {string} endpoint  - e.g. '/api/auth/register'
 * @param {object} body      - plain object; will be JSON-serialised
 * @returns {Promise<object>} - parsed JSON response body
 * @throws {Error}           - with a human-readable `.message` from the backend
 */
const postJSON = async (endpoint, body) => {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  // Try to parse the response body regardless of status code
  // (the backend may return an error message in the JSON body)
  let data
  try {
    data = await response.json()
  } catch {
    // If the response body is not valid JSON, fall back to null
    data = null
  }

  if (!response.ok) {
    // Surface the backend error message when available
    const message =
      data?.message ||
      data?.error ||
      `Request failed with status ${response.status}`
    throw new Error(message)
  }

  return data
}

/**
 * Internal helper — sends a GET request to the given endpoint.
 *
 * @param {string} endpoint  - e.g. '/api/assessments'
 * @returns {Promise<object>} - parsed JSON response body
 * @throws {Error}           - with a human-readable `.message` from the backend
 */
const getJSON = async (endpoint) => {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  })

  let data
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    const message =
      data?.message ||
      data?.error ||
      `Request failed with status ${response.status}`
    throw new Error(message)
  }

  return data
}

/**
 * Internal helper — sends a PUT request (no body) to the given endpoint.
 *
 * @param {string} endpoint  - e.g. '/api/attempts/5/complete'
 * @returns {Promise<object>} - parsed JSON response body
 * @throws {Error}           - with a human-readable `.message` from the backend
 */
const putEmpty = async (endpoint) => {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
  })

  let data
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    const message =
      data?.message ||
      data?.error ||
      `Request failed with status ${response.status}`
    throw new Error(message)
  }

  return data
}

/* ────────────────────────────────────────────────
   Auth endpoints
──────────────────────────────────────────────── */

/**
 * Register a new student account.
 *
 * The backend automatically assigns the STUDENT role — do NOT
 * include a role field here.
 *
 * @param {{ fullName: string, email: string, password: string }} data
 * @returns {Promise<object>} success payload from the backend
 */
export const registerUser = (data) =>
  postJSON('/api/auth/register', {
    fullName: data.fullName,
    email: data.email,
    password: data.password,
  })

/**
 * Log in with existing credentials.
 *
 * @param {{ email: string, password: string }} data
 * @returns {Promise<object>} success payload from the backend (JWT added later)
 */
export const loginUser = (data) =>
  postJSON('/api/auth/login', {
    email: data.email,
    password: data.password,
  })

/* ────────────────────────────────────────────────
   Assessment endpoints
──────────────────────────────────────────────── */

/**
 * Fetch all available assessments.
 *
 * @returns {Promise<Array>} list of assessment objects
 */
export const getAssessments = () => getJSON('/api/assessments')

/**
 * Fetch all questions for a given skill.
 *
 * IMPORTANT: the returned objects include correctAnswer and explanation —
 * the frontend must NOT display those fields to the student during an assessment.
 *
 * @param {number|string} skillId
 * @returns {Promise<Array>} list of question objects
 */
export const getQuestionsBySkill = (skillId) => {
  if (skillId === undefined || skillId === null || skillId === '' || skillId === 'undefined') {
    throw new Error('Assessment skill ID is missing or invalid')
  }
  return getJSON(`/api/questions/skill/${skillId}`)
}

/* ────────────────────────────────────────────────
   Attempt endpoints
──────────────────────────────────────────────── */

/**
 * Start a new assessment attempt for a student.
 *
 * @param {number|string} studentId
 * @param {number|string} assessmentId
 * @returns {Promise<object>} attempt object (contains id, status, startedAt …)
 */
export const startAttempt = async (studentId, assessmentId) => {
  const url = `/api/attempts/start?studentId=${studentId}&assessmentId=${assessmentId}`
  const response = await fetch(`${BASE_URL}${url}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  })
  let data
  try { data = await response.json() } catch { data = null }
  if (!response.ok) {
    const message = data?.message || data?.error || `Request failed with status ${response.status}`
    throw new Error(message)
  }
  return data
}

/**
 * Submit a single answer for a question within an attempt.
 *
 * @param {{ attemptId, questionId, selectedAnswer, timeTakenSeconds }} params
 * @returns {Promise<object>}
 */
export const submitAnswer = async ({ attemptId, questionId, selectedAnswer, timeTakenSeconds }) => {
  const url =
    `/api/answers?attemptId=${attemptId}` +
    `&questionId=${questionId}` +
    `&selectedAnswer=${encodeURIComponent(selectedAnswer)}` +
    `&timeTakenSeconds=${timeTakenSeconds}`

  const response = await fetch(`${BASE_URL}${url}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  })
  let data
  try { data = await response.json() } catch { data = null }
  if (!response.ok) {
    const message = data?.message || data?.error || `Request failed with status ${response.status}`
    throw new Error(message)
  }
  return data
}

/**
 * Mark an attempt as completed (triggers backend scoring).
 *
 * @param {number|string} attemptId
 * @returns {Promise<object>} completed attempt object (score, correctAnswers, …)
 */
export const completeAttempt = (attemptId) =>
  putEmpty(`/api/attempts/${attemptId}/complete`)

/**
 * Get all attempts for a given student.
 *
 * @param {number|string} studentId
 * @returns {Promise<Array>} list of attempt objects
 */
export const getStudentAttempts = (studentId) =>
  getJSON(`/api/attempts/student/${studentId}`)

/* ────────────────────────────────────────────────
   BKT Concept Mastery endpoints
──────────────────────────────────────────────── */

/**
 * Get Bayesian Knowledge Tracing (BKT) concept mastery records for a student.
 *
 * @param {number|string} studentId
 * @returns {Promise<Array<{ conceptId: number, conceptName: string, masteryProbability: number, masteryPercentage: number, updatedAt: string }>>}
 */
export const getStudentMastery = (studentId) =>
  getJSON(`/api/bkt/student/${studentId}`)

/* ────────────────────────────────────────────────
   Recommendation endpoints
──────────────────────────────────────────────── */

/**
 * Get personalised recommendations for a student based on BKT mastery.
 *
 * @param {number|string} studentId
 * @returns {Promise<Array>} list of recommendation objects
 */
export const getRecommendations = (studentId) =>
  getJSON(`/api/recommendations/student/${studentId}`)

/* ────────────────────────────────────────────────
   Concept endpoints
──────────────────────────────────────────────── */

/**
 * Get all concepts (optionally filtered by skill).
 *
 * @returns {Promise<Array>} list of concept objects
 */
export const getConcepts = () => getJSON('/api/concepts')

/**
 * Get concepts for a specific skill.
 *
 * @param {number|string} skillId
 * @returns {Promise<Array>} list of concept objects for that skill
 */
export const getConceptsBySkill = (skillId) =>
  getJSON(`/api/concepts/skill/${skillId}`)

/* ────────────────────────────────────────────────
   Answers endpoint
──────────────────────────────────────────────── */

/**
 * Get all answers for a given attempt.
 *
 * @param {number|string} attemptId
 * @returns {Promise<Array>} list of student answer objects
 */
export const getAnswersByAttempt = (attemptId) =>
  getJSON(`/api/answers/attempt/${attemptId}`)

/**
 * Get a single attempt by ID.
 *
 * @param {number|string} attemptId
 * @returns {Promise<object>} attempt object
 */
export const getAttempt = (attemptId) =>
  getJSON(`/api/attempts/${attemptId}`)

/* ────────────────────────────────────────────────
   Learning Content & Hybrid Recommendation endpoints
──────────────────────────────────────────────── */

/**
 * Get all learning content items.
 * @returns {Promise<Array>} list of LearningContent objects
 */
export const getAllContent = () => getJSON('/api/content')

/**
 * Get learning content by concept ID.
 * @param {number|string} conceptId
 * @returns {Promise<Array>} content items for that concept
 */
export const getContentByConcept = (conceptId) =>
  getJSON(`/api/content/concept/${conceptId}`)

/**
 * Get a single content item by ID.
 * @param {number|string} contentId
 * @returns {Promise<object>} content item
 */
export const getContentItem = (contentId) =>
  getJSON(`/api/content/${contentId}`)

/**
 * Get hybrid recommendations (CBF + CF) for a student.
 * @param {number|string} studentId
 * @returns {Promise<Array>} ranked hybrid recommendation objects
 */
export const getHybridRecommendations = (studentId) =>
  getJSON(`/api/content/recommendations/${studentId}`)

/**
 * Record a content view interaction.
 * @param {number|string} contentId
 * @param {number|string} studentId
 * @returns {Promise<object>} interaction result
 */
export const recordContentView = async (contentId, studentId) => {
  const response = await fetch(
    `${BASE_URL}/api/content/${contentId}/view?studentId=${encodeURIComponent(studentId)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    }
  )
  if (!response.ok) throw new Error(`Failed to record view (${response.status})`)
  return response.json()
}

/**
 * Mark content as completed.
 * @param {number|string} contentId
 * @param {number|string} studentId
 * @param {number} [timeSpentSeconds]
 * @returns {Promise<object>} completion result
 */
export const markContentComplete = async (contentId, studentId, timeSpentSeconds = 0) => {
  const params = new URLSearchParams({ studentId: String(studentId) })
  if (timeSpentSeconds) params.set('timeSpentSeconds', String(timeSpentSeconds))
  const response = await fetch(
    `${BASE_URL}/api/content/${contentId}/complete?${params.toString()}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    }
  )
  if (!response.ok) throw new Error(`Failed to mark complete (${response.status})`)
  return response.json()
}

/**
 * Get student content interactions.
 * @param {number|string} studentId
 * @returns {Promise<Array>} list of interaction objects
 */
export const getStudentContentInteractions = (studentId) =>
  getJSON(`/api/content/interactions/${studentId}`)

/**
 * Get learner profile summary (completed content, view counts).
 * @param {number|string} studentId
 * @returns {Promise<object>} learner profile
 */
export const getLearnerProfile = (studentId) =>
  getJSON(`/api/content/profile/${studentId}`)

/* ────────────────────────────────────────────────
   Student Profile endpoints
──────────────────────────────────────────────── */

/**
 * Get student account profile.
 * @param {number|string} studentId
 * @returns {Promise<object>} UserResponse
 */
export const getStudentProfile = (studentId) =>
  getJSON(`/api/auth/profile/${studentId}`)

/**
 * Update student account profile (fullName).
 * @param {number|string} studentId
 * @param {{ fullName: string }} data
 * @returns {Promise<object>} updated UserResponse
 */
export const updateStudentProfile = async (studentId, data) => {
  const response = await fetch(`${BASE_URL}/api/auth/profile/${encodeURIComponent(studentId)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  const parsed = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(parsed?.message || parsed?.error || `Request failed (${response.status})`)
  }
  return parsed
}

/* ────────────────────────────────────────────────
   AI Tutor Chat endpoint
──────────────────────────────────────────────── */

/**
 * Send a message and conversation history to the Spring Boot AI Tutor backend.
 *
 * @param {string} message
 * @param {Array<{ role: 'user'|'assistant', content: string }>} [history]
 * @returns {Promise<{ reply: string }>}
 */

export const sendChatMessage = (message, history = [], options = {}) => {
  const sanitizedHistory = Array.isArray(history)
    ? history
      .filter(
        (item) =>
          item &&
          (item.role === 'user' || item.role === 'assistant') &&
          typeof item.content === 'string' &&
          item.content.trim().length > 0
      )
      .map((item) => ({
        role: item.role,
        content: item.content,
      }))
    : []

  return postJSON(
    '/api/chat',
    {
      message,
      history: sanitizedHistory,
    },
    { signal: options.signal }
  )
}
