import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { TbArrowRight, TbBrain, TbCheck } from 'react-icons/tb'
import {
  getHybridRecommendations,
  getRecommendations,
  recordContentView,
} from '../../../services/api'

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
 * ContinueLearningCard — shows the highest-priority recommended resource.
 *
 * Uses GET /api/content/recommendations/{studentId} (Hybrid Recommendation System),
 * falling back to GET /api/recommendations/student/{studentId}.
 */
const ContinueLearningCard = () => {
  const navigate = useNavigate()
  const [rec, setRec]         = useState(null)
  const [isContent, setIsContent] = useState(false)
  const [loading, setLoading] = useState(true)
  const studentId = getStoredStudentId()

  useEffect(() => {
    if (!studentId) {
      setLoading(false)
      return
    }

    getHybridRecommendations(studentId)
      .then((data) => {
        const list = Array.isArray(data) ? data : []
        if (list.length > 0) {
          setRec(list.find((r) => !r.alreadyViewed) ?? list[0])
          setIsContent(true)
          return null
        }
        return getRecommendations(studentId).then((legacy) => {
          const legacyList = Array.isArray(legacy) ? legacy : []
          setRec(legacyList[0] ?? null)
          setIsContent(false)
        })
      })
      .catch(() => setRec(null))
      .finally(() => setLoading(false))
  }, [studentId])

  const handleContinue = () => {
    if (!rec) {
      navigate('/assessment/2')
      return
    }
    if (isContent) {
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
    const mode = rec.actionLabel?.toLowerCase().includes('review') ? 'review' : 'practice'
    navigate(`/practice?conceptId=${rec.id}&mode=${mode}`)
  }

  if (loading) {
    return (
      <section className="db-continue" aria-labelledby="continue-heading">
        <div className="concept-mastery__skeleton-row" style={{ height: '120px', borderRadius: '12px' }} />
      </section>
    )
  }

  if (!rec) {
    return (
      <section className="db-continue" aria-labelledby="continue-heading">
        <div className="db-continue__meta">
          <span className="badge">Get Started</span>
        </div>
        <h2 id="continue-heading" className="db-continue__title">
          Take Your Diagnostic Assessment
        </h2>
        <p className="db-continue__subtitle">
          Assess your Python knowledge so the AI can build your learning path.
        </p>
        <div className="db-continue__footer">
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => navigate('/assessment/2')}
          >
            Start Diagnostic
            <TbArrowRight size={14} aria-hidden="true" />
          </button>
        </div>
      </section>
    )
  }

  const masteryPct = rec.masteryPercentage ?? 0
  const isStrong   = masteryPct >= 70
  const ctaLabel   = isContent
    ? (rec.contentType === 'EXERCISE' ? 'Start Exercise' : 'Open Lesson')
    : rec.actionLabel

  return (
    <section className="db-continue" aria-labelledby="continue-heading">
      <div className="db-continue__meta">
        <span className="badge">
          {rec.recommendationType === 'HYBRID' ? 'Hybrid Pick' : isStrong ? 'Advanced' : 'Recommended'}
        </span>
        <span className="db-continue__diff db-continue__diff--amber">
          <TbBrain size={12} aria-hidden="true" />
          {rec.conceptName || 'Python'}
        </span>
      </div>

      <h2 id="continue-heading" className="db-continue__title">
        {rec.title}
      </h2>
      <p className="db-continue__subtitle">{rec.reason}</p>

      <div className="db-continue__progress-wrap">
        <div className="db-continue__progress-header">
          <span className="db-continue__progress-label">Concept Mastery</span>
          <span className="db-continue__progress-pct">{masteryPct}%</span>
        </div>
        <div
          className="db-continue__progress-track"
          role="progressbar"
          aria-valuenow={masteryPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Current mastery: ${masteryPct}%`}
        >
          <div
            className="db-continue__progress-fill"
            style={{ width: `${masteryPct}%` }}
          />
        </div>
      </div>

      <div className="db-continue__footer">
        <span className="db-continue__time">
          {isStrong ? (
            <><TbCheck size={14} aria-hidden="true" /> Strong mastery</>
          ) : (
            `${masteryPct}% mastered`
          )}
        </span>
        <button
          type="button"
          className="btn btn--primary btn--sm"
          onClick={handleContinue}
        >
          {ctaLabel}
          <TbArrowRight size={14} aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}

export default ContinueLearningCard
