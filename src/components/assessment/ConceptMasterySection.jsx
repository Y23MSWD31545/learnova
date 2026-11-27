import { useEffect, useState, useCallback } from 'react'
import {
  TbBrain,
  TbSparkles,
  TbRefresh,
  TbAlertCircle,
  TbCheck,
  TbTrendingUp,
} from 'react-icons/tb'
import { getStudentMastery } from '../../services/api'

/**
 * Categorise mastery percentage into semantic display status.
 *
 * @param {number} pct - 0 to 100
 * @returns {{ label: string, mod: string }}
 */
const getMasteryStatus = (pct) => {
  if (pct >= 70) {
    return { label: 'Strong', mod: 'strong' }
  }
  if (pct >= 40) {
    return { label: 'Improving', mod: 'improving' }
  }
  return { label: 'Needs Attention', mod: 'attention' }
}

/**
 * ConceptMasterySection — renders Bayesian Knowledge Tracing (BKT)
 * concept-level mastery for a given student.
 *
 * Handles:
 *  - Live fetch from GET /api/bkt/student/{studentId}
 *  - Loading skeleton state
 *  - Empty state (no concepts tracked yet)
 *  - Retryable error state
 *  - Interactive progress bars with animated fills
 */
const ConceptMasterySection = ({
  studentId,
  title = 'AI Concept Mastery Profile',
  subtitle = 'Real-time concept mastery estimated by Bayesian Knowledge Tracing (BKT)',
  compact = false,
}) => {
  const [masteries, setMasteries] = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState(null)
  const [animated, setAnimated]   = useState(false)

  const numericStudentId = studentId != null && studentId !== '' && Number.isFinite(Number(studentId))
    ? Number(studentId)
    : null

  const fetchMastery = useCallback(async () => {
    if (!numericStudentId) {
      setLoading(false)
      setMasteries([])
      return
    }

    setLoading(true)
    setError(null)
    setAnimated(false)

    try {
      const data = await getStudentMastery(numericStudentId)
      // data is an array of { conceptId, conceptName, masteryProbability, masteryPercentage, updatedAt }
      setMasteries(Array.isArray(data) ? data : [])
      // Trigger CSS width transition on next render frame
      setTimeout(() => setAnimated(true), 50)
    } catch (err) {
      console.error('Failed to load BKT mastery:', err)
      setError(
        err?.message || 'Unable to load concept mastery data. Please check connection.'
      )
    } finally {
      setLoading(false)
    }
  }, [numericStudentId])

  useEffect(() => {
    fetchMastery()
  }, [fetchMastery])

  return (
    <div className={`concept-mastery ${compact ? 'concept-mastery--compact' : ''}`}>
      {/* Header */}
      <div className="concept-mastery__header">
        <div className="concept-mastery__header-left">
          <div className="concept-mastery__icon-wrap" aria-hidden="true">
            <TbBrain size={22} />
          </div>
          <div>
            <h2 className="concept-mastery__title">{title}</h2>
            {subtitle && (
              <p className="concept-mastery__subtitle">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="concept-mastery__header-right">
          <span className="badge">
            <TbSparkles size={12} aria-hidden="true" />
            BKT Engine
          </span>
          {!loading && (
            <button
              type="button"
              className="concept-mastery__refresh-btn"
              onClick={fetchMastery}
              title="Refresh mastery data"
              aria-label="Refresh mastery data"
            >
              <TbRefresh size={16} />
            </button>
          )}
        </div>
      </div>

      {/* ── Loading State ── */}
      {loading && (
        <div className="concept-mastery__loading" aria-busy="true" aria-label="Loading concept mastery">
          <div className="concept-mastery__skeleton-row" />
          <div className="concept-mastery__skeleton-row" />
          <div className="concept-mastery__skeleton-row" />
        </div>
      )}

      {/* ── Error State ── */}
      {!loading && error && (
        <div className="concept-mastery__error" role="alert">
          <div className="concept-mastery__error-content">
            <TbAlertCircle size={20} className="concept-mastery__error-icon" aria-hidden="true" />
            <div>
              <p className="concept-mastery__error-title">Could not load concept mastery</p>
              <p className="concept-mastery__error-desc">{error}</p>
            </div>
          </div>
          <button
            type="button"
            className="btn btn--secondary btn--sm concept-mastery__retry-btn"
            onClick={fetchMastery}
          >
            <TbRefresh size={14} aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {/* ── Empty State ── */}
      {!loading && !error && masteries.length === 0 && (
        <div className="concept-mastery__empty">
          <div className="concept-mastery__empty-icon" aria-hidden="true">
            <TbTrendingUp size={28} />
          </div>
          <h3 className="concept-mastery__empty-title">No Concept Mastery Yet</h3>
          <p className="concept-mastery__empty-desc">
            Complete a diagnostic assessment to have your engineering concept mastery traced and updated in real time.
          </p>
        </div>
      )}

      {/* ── Data List ── */}
      {!loading && !error && masteries.length > 0 && (
        <div className="concept-mastery__list">
          {masteries.map((item) => {
            const pct = Math.round(
              item.masteryPercentage ?? (item.masteryProbability != null ? item.masteryProbability * 100 : 0)
            )
            const status = getMasteryStatus(pct)

            return (
              <div key={item.conceptId ?? item.conceptName} className="concept-mastery__item">
                <div className="concept-mastery__item-head">
                  <div className="concept-mastery__name-wrap">
                    <span className="concept-mastery__bullet" aria-hidden="true" />
                    <span className="concept-mastery__name">
                      {item.conceptName || `Concept #${item.conceptId}`}
                    </span>
                  </div>

                  <div className="concept-mastery__stats">
                    <span className="concept-mastery__pct">{pct}%</span>
                    <span
                      className={`concept-mastery__pill concept-mastery__pill--${status.mod}`}
                    >
                      {status.mod === 'strong' && <TbCheck size={12} aria-hidden="true" />}
                      {status.label}
                    </span>
                  </div>
                </div>

                {/* Progress bar track */}
                <div
                  className={`concept-mastery__track concept-mastery__track--${status.mod}`}
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${item.conceptName} mastery: ${pct}%`}
                >
                  <div
                    className={`concept-mastery__fill concept-mastery__fill--${status.mod}`}
                    style={{ width: animated ? `${Math.min(100, Math.max(5, pct))}%` : '0%' }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default ConceptMasterySection
