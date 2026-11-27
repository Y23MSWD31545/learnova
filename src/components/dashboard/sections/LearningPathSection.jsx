import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { TbCheck, TbCircleDot, TbArrowRight, TbBrain } from 'react-icons/tb'
import { getStudentMastery } from '../../../services/api'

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
 * Known Python Fundamentals concept ordering (Skill 2).
 * Used to sort the learning path milestones consistently.
 * Concept IDs are matched to backend records by name when possible.
 */
const CONCEPT_ORDER = [
  'Variables and Assignment',
  'Python Operators',
  'Python Data Types',
  'Loops and Iteration',
]

const getConceptStatus = (pct) => {
  if (pct >= 70) return 'completed'
  if (pct >= 10) return 'in_progress'
  return 'locked'
}

/**
 * LearningPathSection — vertical milestone tracker backed by real BKT mastery.
 *
 * Fetches GET /api/bkt/student/{studentId} and maps each concept
 * to a milestone with a dynamic status.
 */
const LearningPathSection = () => {
  const navigate  = useNavigate()
  const [milestones, setMilestones] = useState([])
  const [loading, setLoading]       = useState(true)

  useEffect(() => {
    const studentId = getStoredStudentId()
    if (!studentId) {
      setLoading(false)
      return
    }

    getStudentMastery(studentId)
      .then(data => {
        const records = Array.isArray(data) ? data : []

        if (records.length === 0) {
          setMilestones([])
          return
        }

        // Sort by the known concept order, then alphabetically for unknowns
        const sorted = [...records].sort((a, b) => {
          const idxA = CONCEPT_ORDER.indexOf(a.conceptName ?? '')
          const idxB = CONCEPT_ORDER.indexOf(b.conceptName ?? '')
          if (idxA === -1 && idxB === -1) return 0
          if (idxA === -1) return 1
          if (idxB === -1) return -1
          return idxA - idxB
        })

        setMilestones(sorted.map(m => {
          const pct = Math.round(
            m.masteryPercentage ??
            (m.masteryProbability != null ? m.masteryProbability * 100 : 0)
          )
          return {
            id:          m.conceptId,
            label:       m.conceptName || `Concept #${m.conceptId}`,
            status:      getConceptStatus(pct),
            progress:    pct,
            conceptId:   m.conceptId,
          }
        }))
      })
      .catch(() => setMilestones([]))
      .finally(() => setLoading(false))
  }, [])

  const STATUS_CONFIG = {
    completed:   { Icon: TbCheck,      mod: 'completed', label: 'Strong'      },
    in_progress: { Icon: TbCircleDot,  mod: 'active',    label: 'In Progress' },
    locked:      { Icon: TbBrain,      mod: 'locked',    label: 'Not Started' },
  }

  return (
    <section className="db-path" aria-labelledby="path-heading">
      <div className="db-path__header">
        <h2 id="path-heading" className="db-section-title">Learning Path</h2>
        <span className="badge">Python Fundamentals</span>
      </div>

      {loading && (
        <div className="db-knowledge__loading" aria-busy="true">
          <div className="concept-mastery__skeleton-row" />
          <div className="concept-mastery__skeleton-row" />
          <div className="concept-mastery__skeleton-row" />
        </div>
      )}

      {!loading && milestones.length === 0 && (
        <div className="concept-mastery__empty">
          <p className="concept-mastery__empty-desc">
            Complete an assessment to unlock your learning path.
          </p>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            style={{ marginTop: '0.75rem' }}
            onClick={() => navigate('/assessment/2')}
          >
            Take Diagnostic
            <TbArrowRight size={13} aria-hidden="true" />
          </button>
        </div>
      )}

      {!loading && milestones.length > 0 && (
        <ol className="db-path__list" aria-label="Python learning path milestones">
          {milestones.map((ms, idx) => {
            const cfg  = STATUS_CONFIG[ms.status] ?? STATUS_CONFIG.locked
            const Icon = cfg.Icon

            return (
              <li
                key={ms.id}
                className={`db-path__item db-path__item--${cfg.mod}`}
              >
                {idx < milestones.length - 1 && (
                  <div className="db-path__connector" aria-hidden="true" />
                )}

                <div
                  className={`db-path__icon db-path__icon--${cfg.mod}`}
                  aria-hidden="true"
                >
                  <Icon size={14} />
                </div>

                <div className="db-path__content">
                  <div className="db-path__item-row">
                    <span className="db-path__item-label">{ms.label}</span>
                    <span
                      className={`db-path__status-pill db-path__status-pill--${cfg.mod}`}
                      aria-label={cfg.label}
                    >
                      {cfg.label}
                    </span>
                  </div>

                  {ms.status === 'in_progress' && (
                    <div
                      className="db-path__progress-track"
                      role="progressbar"
                      aria-valuenow={ms.progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${ms.label}: ${ms.progress}% mastery`}
                    >
                      <div
                        className="db-path__progress-fill"
                        style={{ width: `${ms.progress}%` }}
                      />
                    </div>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

export default LearningPathSection
