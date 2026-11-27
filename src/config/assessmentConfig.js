/**
 * assessmentConfig.js
 *
 * Frontend configuration and mappings for assessments.
 *
 * The backend Assessment entity does not currently have a skillId field.
 * This configuration cleanly maps known assessment IDs to their associated skillId,
 * skill metadata, and defaults, while allowing future backend-provided skillIds
 * to take precedence automatically.
 */

export const ASSESSMENT_CONFIG = {
  // Python Fundamentals Diagnostic Assessment
  2: {
    skillId: 2,
    skillName: 'Python Fundamentals',
    defaultQuestionCount: 5,
  },
  // Basic Mathematics Diagnostic Test
  1: {
    skillId: 1,
    skillName: 'Basic Mathematics',
    defaultQuestionCount: 5,
  },
}

/**
 * Resolves the skillId for an assessment.
 * Checks in order:
 * 1. assessment.skill?.id (if backend adds skill association in future)
 * 2. assessment.skillId (if backend adds skillId property in future)
 * 3. Configuration mapping for assessmentId / assessment.id
 *
 * @param {object|string|number} assessmentOrId - assessment object or assessmentId
 * @returns {number|null} the resolved skillId or null if unresolvable
 */
export const getSkillIdForAssessment = (assessmentOrId) => {
  if (!assessmentOrId) return null

  // If passed an assessment object
  if (typeof assessmentOrId === 'object') {
    if (assessmentOrId.skill?.id != null) {
      return Number(assessmentOrId.skill.id)
    }
    if (assessmentOrId.skillId != null) {
      return Number(assessmentOrId.skillId)
    }
    const id = assessmentOrId.id
    if (id != null && ASSESSMENT_CONFIG[id]?.skillId != null) {
      return ASSESSMENT_CONFIG[id].skillId
    }
  }

  // If passed an ID directly (or fallback)
  const id = typeof assessmentOrId === 'object' ? assessmentOrId.id : assessmentOrId
  if (id != null && ASSESSMENT_CONFIG[id]?.skillId != null) {
    return ASSESSMENT_CONFIG[id].skillId
  }

  return null
}

/**
 * Returns configuration metadata for a given assessmentId.
 *
 * @param {string|number} assessmentId
 * @returns {object} metadata object { skillId, skillName, defaultQuestionCount }
 */
export const getAssessmentMetadata = (assessmentId) => {
  return ASSESSMENT_CONFIG[assessmentId] || {}
}
