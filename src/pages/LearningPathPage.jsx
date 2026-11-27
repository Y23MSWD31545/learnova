import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  TbBrain,
  TbCheck,
  TbArrowRight,
  TbRefresh,
  TbSparkles,
  TbBook2,
  TbKeyboard,
  TbCircleDot,
  TbLock,
} from 'react-icons/tb'
import DashboardLayout from '../components/dashboard/layout/DashboardLayout'
import { getStudentMastery, getRecommendations } from '../services/api'

const CONCEPT_ORDER = [
  'Variables and Assignment',
  'Python Operators',
  'Python Data Types',
  'Loops and Iteration',
]

const CONCEPT_DESCRIPTIONS = {
  'Variables and Assignment': 'Learn how to store and manage data using variables, understand naming conventions, and assignment operators.',
  'Python Operators':         'Master arithmetic, comparison, logical, and bitwise operators in Python.',
  'Python Data Types':        'Explore Python\'s built-in types: integers, floats, strings, lists, tuples, and dictionaries.',
  'Loops and Iteration':      'Control flow with for loops, while loops, break, continue, and list comprehensions.',
}

const CONCEPT_IDS = {
  'Variables and Assignment': 1,
  'Python Operators':         2,
  'Python Data Types':        3,
  'Loops and Iteration':      4,
}

const getStatus = (pct) => {
  if (pct >= 70) return 'strong'
  if (pct >= 10) return 'improving'
  return 'not_started'
}

const STATUS_CONFIG = {
  strong:      { label: 'Strong (≥ 70%)',     mod: 'completed', Icon: TbCheck      },
  improving:   { label: 'In Progress',         mod: 'active',    Icon: TbCircleDot  },
  not_started: { label: 'Not Started',         mod: 'locked',    Icon: TbLock       },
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
 * LearningPathPage — /learning-path
 *
 * Shows concept mastery progress across the Python Fundamentals skill,
 * organises concepts into a visual learning path, and links to practice.
 */
const LearningPathPage = () => {
  const navigate = useNavigate()

  const [masteries, setMasteries]         = useState([])
  const [recommendations, setRecommendations] = useState([])
  const [loading, setLoading]             = useState(true)
  const [error, setError]                 = useState(null)

  const fetchData = async () => {
    const studentId = getStoredStudentId()
    if (!studentId) {
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const [masteryData, recData] = await Promise.all([
        getStudentMastery(studentId),
        getRecommendations(studentId).catch(() => []),
      ])

      setMasteries(Array.isArray(masteryData) ? masteryData : [])
      setRecommendations(Array.isArray(recData) ? recData : [])
    } catch (err) {
      setError(err?.message || 'Unable to load learning path.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  // Build concept cards from mastery data + known concept IDs
  const buildConceptCards = () => {
    const masteryMap = {}
    masteries.forEach(m => {
      const pct = Math.round(
        m.masteryPercentage ??
        (m.masteryProbability != null ? m.masteryProbability * 100 : 0)
      )
      masteryMap[m.conceptName] = { pct, conceptId: m.conceptId }
    })

    return CONCEPT_ORDER.map((name, idx) => {
      const masteryInfo = masteryMap[name]
      const pct        = masteryInfo?.pct ?? 0
      const conceptId  = masteryInfo?.conceptId ?? CONCEPT_IDS[name] ?? (idx + 1)
      const status     = getStatus(pct)
      const rec        = recommendations.find(r => r.id === conceptId)

      return {
        id: conceptId,
        name,
        description: CONCEPT_DESCRIPTIONS[name] ?? '',
        pct,
        status,
        hasData: masteryInfo != null,
        rec,
      }
    })
  }

  const concepts = buildConceptCards()
  const completedCount  = concepts.filter(c => c.status === 'strong').length
  const inProgressCount = concepts.filter(c => c.status === 'improving').length
  const overallProgress = concepts.length > 0
    ? Math.round(concepts.reduce((sum, c) => sum + c.pct, 0) / concepts.length)
    : 0

  return (
    <DashboardLayout pageTitle="Learning Path">
      <div className="lp-page">

        {/* ── Page header ── */}
        <div className="lp-page__header">
          <div>
            <h1 className="lp-page__title">
              <TbBrain size={24} aria-hidden="true" />
              Learning Path
            </h1>
            <p className="lp-page__sub">
              Python Fundamentals — your AI-adapted concept progression
            </p>
          </div>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={fetchData}
            aria-label="Refresh learning path"
          >
            <TbRefresh size={15} />
            Refresh
          </button>
        </div>

        {/* ── Progress summary ── */}
        {!loading && !error && (
          <div className="lp-page__summary">
            <div className="lp-page__summary-card">
              <span className="lp-page__summary-value">{completedCount}/{concepts.length}</span>
              <span className="lp-page__summary-label">Concepts Mastered</span>
            </div>
            <div className="lp-page__summary-card">
              <span className="lp-page__summary-value">{inProgressCount}</span>
              <span className="lp-page__summary-label">In Progress</span>
            </div>
            <div className="lp-page__summary-card">
              <span className="lp-page__summary-value">{overallProgress}%</span>
              <span className="lp-page__summary-label">Avg. Mastery</span>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="db-knowledge__loading" aria-busy="true">
            <div className="concept-mastery__skeleton-row" style={{ height: '100px', marginBottom: '1rem', borderRadius: '12px' }} />
            <div className="concept-mastery__skeleton-row" style={{ height: '100px', marginBottom: '1rem', borderRadius: '12px' }} />
            <div className="concept-mastery__skeleton-row" style={{ height: '100px', borderRadius: '12px' }} />
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="concept-mastery__error" role="alert">
            <p className="concept-mastery__error-title">{error}</p>
            <button type="button" className="btn btn--secondary btn--sm" onClick={fetchData}>
              <TbRefresh size={14} /> Retry
            </button>
          </div>
        )}

        {/* No data yet */}
        {!loading && !error && masteries.length === 0 && (
          <div className="concept-mastery__empty">
            <div className="concept-mastery__empty-icon" aria-hidden="true">
              <TbBrain size={32} />
            </div>
            <h2 className="concept-mastery__empty-title">No Mastery Data Yet</h2>
            <p className="concept-mastery__empty-desc">
              Complete a diagnostic assessment to start building your personalised learning path.
            </p>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              style={{ marginTop: '1rem' }}
              onClick={() => navigate('/assessment/2')}
            >
              Take Diagnostic Assessment
              <TbArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Concept cards */}
        {!loading && !error && (
          <div className="lp-page__concepts">
            {concepts.map((concept, idx) => {
              const cfg  = STATUS_CONFIG[concept.status]
              const Icon = cfg.Icon

              return (
                <div
                  key={concept.id}
                  className={`lp-page__concept-card lp-page__concept-card--${cfg.mod}`}
                  role="article"
                  aria-label={`Concept: ${concept.name}`}
                >
                  {/* Step number */}
                  <div className="lp-page__step-num" aria-hidden="true">
                    {idx + 1}
                  </div>

                  {/* Status icon */}
                  <div className={`lp-page__status-icon lp-page__status-icon--${cfg.mod}`} aria-hidden="true">
                    <Icon size={18} />
                  </div>

                  {/* Content */}
                  <div className="lp-page__concept-body">
                    <div className="lp-page__concept-header">
                      <h2 className="lp-page__concept-name">{concept.name}</h2>
                      <span className={`lp-page__status-badge lp-page__status-badge--${cfg.mod}`}>
                        {cfg.label}
                      </span>
                    </div>

                    <p className="lp-page__concept-desc">{concept.description}</p>

                    {/* Mastery bar */}
                    {concept.hasData && (
                      <div className="lp-page__mastery-wrap">
                        <div className="lp-page__mastery-header">
                          <span className="lp-page__mastery-label">BKT Mastery</span>
                          <span className="lp-page__mastery-pct">{concept.pct}%</span>
                        </div>
                        <div
                          className={`lp-page__mastery-track lp-page__mastery-track--${cfg.mod}`}
                          role="progressbar"
                          aria-valuenow={concept.pct}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`${concept.name} mastery: ${concept.pct}%`}
                        >
                          <div
                            className={`lp-page__mastery-fill lp-page__mastery-fill--${cfg.mod}`}
                            style={{ width: `${Math.min(100, Math.max(4, concept.pct))}%` }}
                          />
                        </div>
                        {concept.rec && (
                          <p className="lp-page__rec-reason">
                            <TbSparkles size={12} aria-hidden="true" />
                            {concept.rec.reason}
                          </p>
                        )}
                      </div>
                    )}

                    {!concept.hasData && (
                      <p className="lp-page__no-data">No mastery data yet — take an assessment to track this concept.</p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="lp-page__concept-actions">
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => navigate(`/lessons?conceptId=${concept.id}`)}
                    >
                      <TbBook2 size={14} aria-hidden="true" />
                      Lesson
                    </button>
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      onClick={() => navigate(`/practice?conceptId=${concept.id}&mode=practice`)}
                    >
                      <TbKeyboard size={14} aria-hidden="true" />
                      Practice
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Start assessment CTA when no data */}
        {!loading && !error && masteries.length === 0 && concepts.length > 0 && null}

      </div>
    </DashboardLayout>
  )
}

export default LearningPathPage
