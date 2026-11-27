import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { TbAlertTriangle, TbAlertCircle, TbBrain, TbRefresh, TbArrowRight } from 'react-icons/tb'
import { getStudentMastery } from '../../../services/api'
import {
  HIGH_PRIORITY_THRESHOLD,
  KNOWLEDGE_GAP_THRESHOLD,
} from '../../../constants/mastery'

/**
 * Priority configuration: icon + CSS modifier.
 */
const PRIORITY_CONFIG = {
  high:   { Icon: TbAlertTriangle, mod: 'high'   },
  medium: { Icon: TbAlertCircle,   mod: 'medium' },
}

const PRIORITY_RANK = { high: 0, medium: 1 }

/**
 * Reads the logged-in student ID from localStorage safely.
 * Returns a number, or null if not found/invalid.
 */
const getStoredStudentId = () => {
  try {
    const raw = localStorage.getItem('learnovaUser')
    if (!raw) return null
    const parsed = JSON.parse(raw)
    const rawId = parsed?.id ?? parsed?.studentId ?? parsed?.userId ?? null
    if (rawId == null || rawId === '') return null
    const num = Number(rawId)
    return Number.isFinite(num) && num > 0 ? num : null
  } catch {
    return null
  }
}

/**
 * Resolve a 0–100 mastery percentage from an API record.
 * Prefers masteryPercentage; otherwise derives from masteryProbability.
 * Returns null when neither value is usable.
 */
const toMasteryPercentage = (item) => {
  if (!item || typeof item !== 'object') return null

  const pctRaw = item.masteryPercentage
  if (pctRaw != null && pctRaw !== '') {
    const pct = Number(pctRaw)
    if (Number.isFinite(pct)) {
      return Math.round(Math.min(100, Math.max(0, pct)))
    }
  }

  const probRaw = item.masteryProbability
  if (probRaw != null && probRaw !== '') {
    const prob = Number(probRaw)
    if (Number.isFinite(prob)) {
      return Math.round(Math.min(100, Math.max(0, prob * 100)))
    }
  }

  return null
}

const getPriority = (pct) =>
  pct < HIGH_PRIORITY_THRESHOLD ? 'high' : 'medium'

const buildActionText = (conceptName, priority) => {
  const name = conceptName || 'this concept'
  if (priority === 'high') {
    return `Your mastery of ${name} is still low. Focus extra review on this concept before moving on.`
  }
  return `${name} is improving but not yet strong. A targeted review will help raise your mastery.`
}

/**
 * Derive knowledge-gap cards from BKT mastery records.
 * Concepts at or above KNOWLEDGE_GAP_THRESHOLD are omitted.
 */
const deriveKnowledgeGaps = (records) => {
  const list = Array.isArray(records) ? records : []

  return list
    .map((item, index) => {
      const mastery = toMasteryPercentage(item)
      if (mastery == null || mastery >= KNOWLEDGE_GAP_THRESHOLD) return null

      const topic = item.conceptName || `Concept #${item.conceptId ?? index}`
      const priority = getPriority(mastery)

      return {
        id: item.conceptId ?? `gap-${index}`,
        topic,
        mastery,
        priority,
        action: buildActionText(item.conceptName, priority),
      }
    })
    .filter(Boolean)
    .sort((a, b) => {
      const rankDiff = (PRIORITY_RANK[a.priority] ?? 1) - (PRIORITY_RANK[b.priority] ?? 1)
      if (rankDiff !== 0) return rankDiff
      return a.mastery - b.mastery
    })
}

/**
 * KnowledgeGapsSection — concepts below the shared mastery threshold.
 *
 * Fetches GET /api/bkt/student/{studentId} and derives gaps client-side.
 */
const KnowledgeGapsSection = () => {
  const navigate                    = useNavigate()
  const [gaps, setGaps]         = useState([])
  const [hasRecords, setHasRecords] = useState(false)
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)
  const requestIdRef            = useRef(0)

  const fetchGaps = useCallback(async () => {
    const requestId = ++requestIdRef.current
    const studentId = getStoredStudentId()

    if (!studentId) {
      if (requestId !== requestIdRef.current) return
      setGaps([])
      setHasRecords(false)
      setError(null)
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const data = await getStudentMastery(studentId)
      if (requestId !== requestIdRef.current) return

      const records = Array.isArray(data) ? data : []
      setHasRecords(records.length > 0)
      setGaps(deriveKnowledgeGaps(records))
    } catch (err) {
      if (requestId !== requestIdRef.current) return
      console.error('Failed to load knowledge gaps:', err)
      setGaps([])
      setHasRecords(false)
      setError(err?.message || 'Unable to load knowledge gaps.')
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    fetchGaps()

    const handleStorageChange = (e) => {
      if (e.key === 'learnovaUser') {
        fetchGaps()
      }
    }
    window.addEventListener('storage', handleStorageChange)

    return () => {
      requestIdRef.current += 1
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [fetchGaps])

  const emptyTitle = hasRecords
    ? 'No knowledge gaps right now'
    : 'No concept mastery data yet'
  const emptyDesc = hasRecords
    ? `Every recorded concept is at ${KNOWLEDGE_GAP_THRESHOLD}% mastery or higher. Keep practicing to stay sharp.`
    : 'Complete a diagnostic assessment so Bayesian Knowledge Tracing can identify concepts that need review.'

  return (
    <section className="db-gaps" aria-labelledby="gaps-heading">
      <h2 id="gaps-heading" className="db-section-title">
        Knowledge Gaps
      </h2>
      <p className="db-gaps__sub">
        Concepts below {KNOWLEDGE_GAP_THRESHOLD}% mastery, based on your BKT profile:
      </p>

      {loading && (
        <div className="db-knowledge__loading" aria-busy="true">
          <div className="concept-mastery__skeleton-row" />
          <div className="concept-mastery__skeleton-row" />
          <div className="concept-mastery__skeleton-row" />
        </div>
      )}

      {!loading && error && (
        <div className="concept-mastery__error" role="alert">
          <div className="concept-mastery__error-content">
            <TbAlertCircle size={20} className="concept-mastery__error-icon" aria-hidden="true" />
            <div>
              <p className="concept-mastery__error-title">Unable to load knowledge gaps</p>
              <p className="concept-mastery__error-desc">{error}</p>
            </div>
          </div>
          <button
            type="button"
            className="btn btn--secondary btn--sm concept-mastery__retry-btn"
            onClick={fetchGaps}
          >
            <TbRefresh size={14} aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {!loading && !error && gaps.length === 0 && (
        <div className="concept-mastery__empty">
          <div className="concept-mastery__empty-icon" aria-hidden="true">
            <TbBrain size={28} />
          </div>
          <h3 className="concept-mastery__empty-title">{emptyTitle}</h3>
          <p className="concept-mastery__empty-desc">{emptyDesc}</p>
        </div>
      )}

      {!loading && !error && gaps.length > 0 && (
        <div className="db-gaps__list">
          {gaps.map((gap) => {
            const cfg  = PRIORITY_CONFIG[gap.priority] ?? PRIORITY_CONFIG.medium
            const Icon = cfg.Icon

            return (
              <div
                key={gap.id}
                className={`db-gaps__card db-gaps__card--${cfg.mod}`}
                role="article"
                aria-label={`Knowledge gap: ${gap.topic}`}
              >
                <div
                  className={`db-gaps__icon db-gaps__icon--${cfg.mod}`}
                  aria-hidden="true"
                >
                  <Icon size={16} />
                </div>

                <div className="db-gaps__body">
                  <div className="db-gaps__row">
                    <span className="db-gaps__topic">{gap.topic}</span>
                    <span className="db-gaps__mastery">
                      Mastery: <strong>{gap.mastery}%</strong>
                    </span>
                  </div>
                  <p className="db-gaps__action-text">{gap.action}</p>
                </div>

                <button
                  type="button"
                  className="btn btn--secondary btn--sm db-gaps__btn"
                  onClick={() => navigate(`/practice?conceptId=${gap.id}&mode=review`)}
                  aria-label={`Practice ${gap.topic}`}
                >
                  Practice
                  <TbArrowRight size={13} aria-hidden="true" />
                </button>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default KnowledgeGapsSection
