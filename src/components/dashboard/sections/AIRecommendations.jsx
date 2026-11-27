import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  TbSparkles,
  TbRefresh,
  TbCode,
  TbAlertCircle,
  TbBrain,
  TbBook2,
  TbArrowRight,
} from 'react-icons/tb'
import {
  getHybridRecommendations,
  getRecommendations,
  recordContentView,
} from '../../../services/api'

const ICON_MAP = {
  refresh:  TbRefresh,
  code:     TbCode,
  sparkles: TbSparkles,
  LESSON:   TbBook2,
  EXERCISE: TbCode,
  VIDEO:    TbBrain,
}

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
 * AIRecommendations — dashboard recommendations card powered by the
 * Hybrid Recommendation System (Content-Based Filtering + Collaborative Filtering).
 *
 * Clearly distinguishes between:
 *   - Hybrid recommendations (CBF + CF active)
 *   - Content-Based cold-start recommendations (when CF data is insufficient)
 */
const AIRecommendations = () => {
  const navigate = useNavigate()

  const [recommendations, setRecommendations] = useState([])
  const [isHybridMode, setIsHybridMode]       = useState(false)
  const [hasContentRecs, setHasContentRecs]   = useState(false)
  const [loading, setLoading]                 = useState(true)
  const [error, setError]                     = useState('')

  const fetchRecommendations = async () => {
    setLoading(true)
    setError('')

    const studentId = getStoredStudentId()

    if (!studentId) {
      setError('Please log in to view your recommendations.')
      setLoading(false)
      return
    }

    try {
      const hybridData = await getHybridRecommendations(studentId).catch(() => [])
      if (Array.isArray(hybridData) && hybridData.length > 0) {
        setRecommendations(hybridData.slice(0, 4))
        setHasContentRecs(true)
        setIsHybridMode(hybridData.some((r) => r.recommendationType === 'HYBRID'))
        setLoading(false)
        return
      }

      // Fallback to concept-level BKT recommendations if no content is seeded
      const legacyData = await getRecommendations(studentId)
      const list = Array.isArray(legacyData) ? legacyData : []
      setRecommendations(list)
      setHasContentRecs(false)
      setIsHybridMode(false)
    } catch (err) {
      setError(err.message || 'Unable to load recommendations.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRecommendations()
  }, [])

  const handleRecommendation = async (rec) => {
    const studentId = getStoredStudentId()

    if (hasContentRecs) {
      if (studentId && rec.id) {
        recordContentView(rec.id, studentId).catch(() => {})
      }
      if (rec.contentType === 'EXERCISE' || rec.contentUrl?.startsWith('/practice')) {
        navigate(rec.contentUrl || `/practice?conceptId=${rec.conceptId}`)
      } else {
        navigate(`/lessons/${rec.id}`)
      }
      return
    }

    const conceptId = rec.id
    const mode = rec.actionLabel?.toLowerCase().includes('review') ? 'review' : 'practice'
    navigate(`/practice?conceptId=${encodeURIComponent(conceptId)}&mode=${mode}`)
  }

  const badgeLabel = isHybridMode
    ? 'Hybrid AI'
    : 'Content-Based (Cold-Start)'

  return (
    <section className="db-recs" aria-labelledby="recs-heading">
      <div className="db-recs__header">
        <h2 id="recs-heading" className="db-section-title">
          AI Recommendations
        </h2>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span className="badge" title={isHybridMode ? 'Content-Based + Collaborative Filtering' : 'Content-Based Filtering (insufficient collaborative data)'}>
            <TbSparkles size={12} aria-hidden="true" />
            {badgeLabel}
          </span>
          {!loading && (
            <button
              type="button"
              className="concept-mastery__refresh-btn"
              onClick={fetchRecommendations}
              title="Refresh recommendations"
              aria-label="Refresh recommendations"
            >
              <TbRefresh size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="db-knowledge__loading" aria-busy="true">
          <div className="concept-mastery__skeleton-row" />
          <div className="concept-mastery__skeleton-row" />
          <div className="concept-mastery__skeleton-row" />
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="concept-mastery__error" role="alert">
          <div className="concept-mastery__error-content">
            <TbAlertCircle size={20} className="concept-mastery__error-icon" aria-hidden="true" />
            <div>
              <p className="concept-mastery__error-title">Unable to load recommendations</p>
              <p className="concept-mastery__error-desc">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && recommendations.length === 0 && (
        <div className="concept-mastery__empty">
          <div className="concept-mastery__empty-icon" aria-hidden="true">
            <TbBrain size={28} />
          </div>
          <h3 className="concept-mastery__empty-title">No Recommendations Yet</h3>
          <p className="concept-mastery__empty-desc">
            Complete a diagnostic assessment so the AI can generate personalised
            learning recommendations based on your mastery profile.
          </p>
        </div>
      )}

      {/* Recommendation cards */}
      {!loading && !error && recommendations.length > 0 && (
        <>
          <div className="db-recs__list">
            {recommendations.map((rec, idx) => {
              const Icon = ICON_MAP[rec.contentType] ?? ICON_MAP[rec.iconName] ?? TbSparkles

              return (
                <div
                  key={rec.id ?? idx}
                  className="db-recs__card"
                  role="article"
                  aria-label={`Recommendation ${idx + 1}: ${rec.title}`}
                >
                  <div className="db-recs__card-icon" aria-hidden="true">
                    <Icon size={16} />
                  </div>

                  <div className="db-recs__card-body">
                    <p className="db-recs__card-title">
                      {rec.title}
                    </p>

                    {hasContentRecs && (
                      <p className="db-recs__card-mastery">
                        {rec.conceptName} · {rec.contentType} · {rec.difficulty}
                        {rec.hybridScore != null && (
                          <> · Match: <strong>{Math.round(rec.hybridScore * 100)}%</strong></>
                        )}
                      </p>
                    )}

                    {!hasContentRecs && rec.masteryPercentage != null && (
                      <p className="db-recs__card-mastery">
                        Current mastery: <strong>{rec.masteryPercentage}%</strong>
                      </p>
                    )}

                    <p className="db-recs__card-reason">
                      {rec.reason}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="btn btn--primary btn--sm db-recs__card-btn"
                    onClick={() => handleRecommendation(rec)}
                  >
                    {hasContentRecs
                      ? (rec.contentType === 'EXERCISE' ? 'Practice' : 'Open')
                      : rec.actionLabel}
                  </button>
                </div>
              )
            })}
          </div>

          <div style={{ marginTop: '0.75rem', textAlign: 'right' }}>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => navigate('/recommendations')}
            >
              View All Recommendations
              <TbArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </section>
  )
}

export default AIRecommendations
