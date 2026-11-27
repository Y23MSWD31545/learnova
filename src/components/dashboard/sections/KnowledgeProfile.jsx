import { useEffect, useRef, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { TbSparkles, TbBrain, TbRefresh, TbAlertCircle, TbArrowRight } from 'react-icons/tb'
import { getStudentMastery } from '../../../services/api'
import {
  MASTERY_ATTENTION_THRESHOLD,
  MASTERY_STRONG_THRESHOLD,
} from '../../../constants/mastery'

/**
 * Maps mastery percentage to display label and CSS modifier.
 *
 * @param {number} pct
 * @returns {{ label: string, mod: 'strong'|'improving'|'attention' }}
 */
const getStatusConfig = (pct) => {
  if (pct >= MASTERY_STRONG_THRESHOLD) {
    return { label: 'Strong', mod: 'strong' }
  }
  if (pct >= MASTERY_ATTENTION_THRESHOLD) {
    return { label: 'Improving', mod: 'improving' }
  }
  return { label: 'Needs Attention', mod: 'attention' }
}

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
 * KnowledgeProfile — real-time BKT concept mastery bars for the logged-in student.
 *
 * Fetches concept mastery from GET /api/bkt/student/{studentId} and renders
 * animated mastery bars, percentages, and semantic status badges.
 */
const KnowledgeProfile = () => {
  const [studentId, setStudentId] = useState(() => getStoredStudentId())
  const [masteries, setMasteries] = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState(null)
  const [animated, setAnimated]   = useState(false)
  const sectionRef                = useRef(null)

  const fetchMastery = useCallback(async () => {
    const currentId = getStoredStudentId()
    setStudentId(currentId)

    if (!currentId) {
      setLoading(false)
      setMasteries([])
      return
    }

    setLoading(true)
    setError(null)
    setAnimated(false)

    try {
      const data = await getStudentMastery(currentId)
      setMasteries(Array.isArray(data) ? data : [])
      setTimeout(() => setAnimated(true), 60)
    } catch (err) {
      console.error('Failed to load student mastery in KnowledgeProfile:', err)
      setError(err?.message || 'Unable to load your knowledge profile.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchMastery()

    const handleStorageChange = (e) => {
      if (e.key === 'learnovaUser') {
        fetchMastery()
      }
    }
    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [fetchMastery])

  return (
    <section
      className="db-knowledge"
      aria-labelledby="knowledge-heading"
      ref={sectionRef}
    >
      {/* Header */}
      <div className="db-knowledge__header">
        <div>
          <h2 id="knowledge-heading" className="db-section-title">
            Knowledge Profile
          </h2>
          <p className="db-knowledge__sub">
            Your concept mastery levels, tracked via Bayesian Knowledge Tracing (BKT).
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span className="badge">
            <TbSparkles size={12} aria-hidden="true" />
            BKT Engine
          </span>
          {!loading && studentId && (
            <button
              type="button"
              className="concept-mastery__refresh-btn"
              onClick={fetchMastery}
              title="Refresh mastery levels"
              aria-label="Refresh mastery levels"
            >
              <TbRefresh size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="db-knowledge__legend" aria-label="Mastery level legend">
        <span className="db-knowledge__legend-item db-knowledge__legend-item--strong">
          Strong ({MASTERY_STRONG_THRESHOLD}–100%)
        </span>
        <span className="db-knowledge__legend-item db-knowledge__legend-item--improving">
          Improving ({MASTERY_ATTENTION_THRESHOLD}–{MASTERY_STRONG_THRESHOLD - 1}%)
        </span>
        <span className="db-knowledge__legend-item db-knowledge__legend-item--attention">
          Needs Attention (0–{MASTERY_ATTENTION_THRESHOLD - 1}%)
        </span>
      </div>

      {/* ── Loading state ── */}
      {loading && (
        <div className="db-knowledge__loading" aria-busy="true">
          <div className="concept-mastery__skeleton-row" />
          <div className="concept-mastery__skeleton-row" />
          <div className="concept-mastery__skeleton-row" />
        </div>
      )}

      {/* ── Error state ── */}
      {!loading && error && (
        <div className="concept-mastery__error" role="alert">
          <div className="concept-mastery__error-content">
            <TbAlertCircle size={20} className="concept-mastery__error-icon" aria-hidden="true" />
            <div>
              <p className="concept-mastery__error-title">Unable to load Knowledge Profile</p>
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

      {/* ── Empty state (No assessments taken or no BKT data) ── */}
      {!loading && !error && masteries.length === 0 && (
        <div className="concept-mastery__empty">
          <div className="concept-mastery__empty-icon" aria-hidden="true">
            <TbBrain size={28} />
          </div>
          <h3 className="concept-mastery__empty-title">No Concept Mastery Data Yet</h3>
          <p className="concept-mastery__empty-desc">
            Complete a diagnostic assessment to start mapping your engineering concept strengths and weaknesses.
          </p>
          <Link
            to="/assessment/2"
            className="btn btn--primary btn--sm"
            style={{ marginTop: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
          >
            Take Python Assessment
            <TbArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      )}

      {/* ── Mastery bars (Real BKT Data) ── */}
      {!loading && !error && masteries.length > 0 && (
        <div className="db-knowledge__bars">
          {masteries.map((item) => {
            const pct = Math.round(
              item.masteryPercentage ??
                (item.masteryProbability != null ? item.masteryProbability * 100 : 0)
            )
            const cfg = getStatusConfig(pct)

            return (
              <div key={item.conceptId ?? item.conceptName} className="db-knowledge__row">
                {/* Concept name + pill */}
                <div className="db-knowledge__row-header">
                  <span className="db-knowledge__topic">
                    {item.conceptName || `Concept #${item.conceptId}`}
                  </span>
                  <div className="db-knowledge__row-right">
                    <span className="db-knowledge__pct">{pct}%</span>
                    <span
                      className={`db-knowledge__pill db-knowledge__pill--${cfg.mod}`}
                      aria-label={`Status: ${cfg.label}`}
                    >
                      {cfg.label}
                    </span>
                  </div>
                </div>

                {/* Bar track */}
                <div
                  className={`db-knowledge__track db-knowledge__track--${cfg.mod}`}
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${item.conceptName} mastery: ${pct}%`}
                >
                  <div
                    className={`db-knowledge__fill db-knowledge__fill--${cfg.mod}`}
                    style={{ width: animated ? `${Math.min(100, Math.max(5, pct))}%` : '0%' }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default KnowledgeProfile

