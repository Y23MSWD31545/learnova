import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  TbSparkles,
  TbRefresh,
  TbArrowRight,
  TbBook2,
  TbCode,
  TbBrain,
  TbAlertCircle,
  TbLoader2,
  TbCheck,
  TbStar,
} from 'react-icons/tb'
import DashboardLayout from '../components/dashboard/layout/DashboardLayout'

const BASE_URL = 'http://localhost:8080'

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

const CONTENT_TYPE_ICONS = {
  LESSON:   TbBook2,
  EXERCISE: TbCode,
  VIDEO:    TbBrain,
  ARTICLE:  TbBook2,
  EXAMPLE:  TbCode,
  QUIZ:     TbBrain,
}

const DIFFICULTY_COLORS = {
  BEGINNER:     'green',
  INTERMEDIATE: 'blue',
  ADVANCED:     'purple',
}

const RecCard = ({ rec, onAction, onViewLesson }) => {
  const Icon = CONTENT_TYPE_ICONS[rec.contentType] ?? TbBook2
  const diffColor = DIFFICULTY_COLORS[rec.difficulty] ?? 'blue'
  const isHybrid = rec.recommendationType === 'HYBRID'

  return (
    <div
      className="rec-card"
      role="article"
      aria-label={`Recommendation: ${rec.title}`}
    >
      {/* Header */}
      <div className="rec-card__header">
        <div className={`rec-card__icon rec-card__icon--${diffColor}`}>
          <Icon size={20} aria-hidden="true" />
        </div>
        <div className="rec-card__meta">
          <span className="rec-card__type">{rec.contentType}</span>
          <span className={`rec-card__diff rec-card__diff--${diffColor}`}>
            {rec.difficulty}
          </span>
          {isHybrid ? (
            <span className="badge rec-card__method">
              <TbSparkles size={10} /> Hybrid AI
            </span>
          ) : (
            <span className="badge rec-card__method rec-card__method--cbf">
              Content-Based (Cold-Start)
            </span>
          )}
        </div>
      </div>

      {/* Title and concept */}
      <h3 className="rec-card__title">{rec.title}</h3>
      <p className="rec-card__concept">
        <TbBrain size={13} aria-hidden="true" />
        {rec.conceptName}
        {rec.masteryPercentage != null && (
          <span className="rec-card__mastery"> · Mastery: {rec.masteryPercentage}%</span>
        )}
      </p>

      {/* Description */}
      <p className="rec-card__desc">{rec.description}</p>

      {/* Recommendation reason */}
      <div className="rec-card__reason">
        <TbStar size={13} aria-hidden="true" />
        <span>{rec.reason}</span>
      </div>

      {/* Scores */}
      {rec.hybridScore != null && (
        <div className="rec-card__scores">
          <span>Relevance: {Math.round(rec.hybridScore * 100)}%</span>
          {isHybrid && (
            <>
              <span>CBF: {Math.round(rec.cbfScore * 100)}%</span>
              <span>CF: {Math.round(rec.cfScore * 100)}%</span>
            </>
          )}
        </div>
      )}

      {/* Already viewed indicator */}
      {rec.alreadyViewed && (
        <div className="rec-card__viewed">
          <TbCheck size={12} /> Previously viewed
        </div>
      )}

      {/* Actions */}
      <div className="rec-card__actions">
        <button
          type="button"
          className="btn btn--primary btn--sm"
          onClick={() => onViewLesson(rec)}
        >
          Open Content
          <TbArrowRight size={14} aria-hidden="true" />
        </button>
        {rec.contentType === 'EXERCISE' && (
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => onAction(rec)}
          >
            <TbCode size={14} aria-hidden="true" />
            Practice
          </button>
        )}
      </div>
    </div>
  )
}

/**
 * RecommendationsPage — /recommendations
 *
 * Displays hybrid recommendations from the full Hybrid Recommendation System.
 * Falls back to legacy BKT-based recommendations when no learning content exists.
 */
const RecommendationsPage = () => {
  const navigate = useNavigate()
  const [recs, setRecs]           = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState('')
  const [isHybrid, setIsHybrid]   = useState(false)
  const [filterType, setFilterType] = useState('ALL')

  const studentId = getStoredStudentId()

  const fetchRecommendations = useCallback(async () => {
    if (!studentId) {
      setError('Please log in to view recommendations.')
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    try {
      // Try hybrid recommendations first
      const hybridRes = await fetch(`${BASE_URL}/api/content/recommendations/${studentId}`)
      if (hybridRes.ok) {
        const hybridData = await hybridRes.json()
        if (Array.isArray(hybridData) && hybridData.length > 0) {
          setRecs(hybridData)
          setIsHybrid(true)
          setLoading(false)
          return
        }
      }

      // Fall back to legacy BKT-based recommendations
      const legacyRes = await fetch(`${BASE_URL}/api/recommendations/student/${studentId}`)
      if (legacyRes.ok) {
        const legacyData = await legacyRes.json()
        setRecs(Array.isArray(legacyData) ? legacyData : [])
        setIsHybrid(false)
      } else {
        throw new Error('Unable to load recommendations.')
      }
    } catch (err) {
      setError(err.message || 'Unable to load recommendations.')
    } finally {
      setLoading(false)
    }
  }, [studentId])

  useEffect(() => {
    fetchRecommendations()
  }, [fetchRecommendations])

  const handleViewLesson = async (rec) => {
    // Record view interaction
    if (rec.id && studentId) {
      try {
        await fetch(`${BASE_URL}/api/content/${rec.id}/view?studentId=${studentId}`, {
          method: 'POST',
        })
      } catch {
        // non-critical
      }
    }

    // Navigate to content
    if (rec.contentUrl) {
      if (rec.contentUrl.startsWith('/practice')) {
        navigate(rec.contentUrl)
      } else if (rec.contentUrl.startsWith('/lessons') || rec.contentType === 'LESSON' || rec.contentType === 'ARTICLE') {
        navigate(`/lessons/${rec.id}`)
      } else {
        navigate(rec.contentUrl)
      }
    } else if (rec.contentType === 'EXERCISE' || !rec.contentType) {
      navigate(`/practice?conceptId=${rec.conceptId ?? rec.id}`)
    } else {
      navigate(`/lessons/${rec.id}`)
    }
  }

  const handleAction = (rec) => {
    navigate(`/practice?conceptId=${rec.conceptId ?? rec.id}`)
  }

  const contentTypes = ['ALL', ...new Set(recs.map(r => r.contentType).filter(Boolean))]
  const filtered = filterType === 'ALL' ? recs : recs.filter(r => r.contentType === filterType)

  return (
    <DashboardLayout pageTitle="Recommendations">
      <div className="recs-page">
        {/* Page header */}
        <div className="recs-page__header">
          <div>
            <h1 className="recs-page__title">
              <TbSparkles size={24} aria-hidden="true" />
              AI Recommendations
            </h1>
            <p className="recs-page__subtitle">
              {isHybrid
                ? 'Personalised content recommendations powered by Content-Based Filtering and Collaborative Filtering.'
                : 'Personalised concept recommendations based on your Bayesian Knowledge Tracing mastery profile.'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            {isHybrid && (
              <span className="badge">
                <TbSparkles size={12} /> Hybrid AI System
              </span>
            )}
            {!loading && (
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={fetchRecommendations}
                aria-label="Refresh recommendations"
              >
                <TbRefresh size={15} />
                Refresh
              </button>
            )}
          </div>
        </div>

        {/* System explanation */}
        <div className="recs-page__info-box">
          <h3>How Recommendations Work</h3>
          {isHybrid ? (
            <p>
              <strong>Hybrid Recommendation System:</strong> Content-Based Filtering (CBF) scores content by matching
              it to your BKT mastery profile. Collaborative Filtering (CF) recommends content engaged by similar
              learners. The final score is: <code>R = 0.6 × CBF + 0.4 × CF</code>.
            </p>
          ) : (
            <p>
              <strong>Content-Based Recommendations:</strong> Recommendations are based on your Bayesian Knowledge
              Tracing (BKT) mastery. Take assessments and practice to build your profile and unlock full
              hybrid recommendations.
            </p>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div className="recs-page__loading" aria-busy="true">
            <TbLoader2 size={28} className="asmt-intro__spinner" />
            <p>Loading your recommendations…</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="concept-mastery__error" role="alert">
            <div className="concept-mastery__error-content">
              <TbAlertCircle size={20} className="concept-mastery__error-icon" />
              <div>
                <p className="concept-mastery__error-title">Unable to load recommendations</p>
                <p className="concept-mastery__error-desc">{error}</p>
              </div>
            </div>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={fetchRecommendations}
            >
              <TbRefresh size={14} /> Retry
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && recs.length === 0 && (
          <div className="concept-mastery__empty">
            <div className="concept-mastery__empty-icon"><TbBrain size={28} /></div>
            <h3 className="concept-mastery__empty-title">No Recommendations Yet</h3>
            <p className="concept-mastery__empty-desc">
              Complete the diagnostic assessment to generate personalized recommendations.
            </p>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              style={{ marginTop: '0.75rem' }}
              onClick={() => navigate('/assessment/2')}
            >
              Take Assessment
              <TbArrowRight size={14} />
            </button>
          </div>
        )}

        {/* Filter bar */}
        {!loading && !error && recs.length > 0 && isHybrid && (
          <div className="recs-page__filter-bar">
            {contentTypes.map(type => (
              <button
                key={type}
                type="button"
                className={`btn btn--sm ${filterType === type ? 'btn--primary' : 'btn--secondary'}`}
                onClick={() => setFilterType(type)}
              >
                {type}
              </button>
            ))}
          </div>
        )}

        {/* Recommendation cards */}
        {!loading && !error && filtered.length > 0 && (
          <div className="recs-page__grid">
            {filtered.map((rec, idx) => (
              <RecCard
                key={rec.id ?? idx}
                rec={rec}
                onAction={handleAction}
                onViewLesson={handleViewLesson}
              />
            ))}
          </div>
        )}

        {/* Legacy recommendations (non-hybrid) */}
        {!loading && !error && recs.length > 0 && !isHybrid && (
          <div className="recs-page__legacy-list">
            {recs.map((rec, idx) => (
              <div key={rec.id ?? idx} className="rec-legacy-card">
                <div className="rec-legacy-card__body">
                  <h3 className="rec-legacy-card__title">{rec.title}</h3>
                  <p className="rec-legacy-card__reason">{rec.reason}</p>
                  {rec.masteryPercentage != null && (
                    <p className="rec-legacy-card__mastery">
                      Mastery: <strong>{rec.masteryPercentage}%</strong>
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => navigate(`/practice?conceptId=${rec.id}`)}
                >
                  {rec.actionLabel || 'Practice'}
                  <TbArrowRight size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default RecommendationsPage
