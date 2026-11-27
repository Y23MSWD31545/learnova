import { useState, useEffect } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import {
  TbTrophy,
  TbCheck,
  TbListNumbers,
  TbArrowRight,
  TbLoader2,
  TbAlertCircle,
  TbStar,
  TbTarget,
} from 'react-icons/tb'
import DashboardLayout from '../components/dashboard/layout/DashboardLayout'
import { getStudentAttempts } from '../services/api'
import ConceptMasterySection from '../components/assessment/ConceptMasterySection'

/**
 * Reads the logged-in user from localStorage.
 */
const getStoredUser = () => {
  try {
    const raw = localStorage.getItem('learnovaUser')
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

/**
 * Returns a performance message based on score percentage.
 *
 * @param {number} score  0–100
 * @returns {{ message: string, level: 'excellent'|'good'|'fair'|'needs-work' }}
 */
const getPerformanceInfo = (score) => {
  if (score >= 90) {
    return {
      message: 'Excellent performance! You have a strong foundation in Python.',
      level: 'excellent',
    }
  }
  if (score >= 70) {
    return {
      message: 'Good performance! You have a solid foundation with some areas to improve.',
      level: 'good',
    }
  }
  if (score >= 50) {
    return {
      message: "You're making progress. Some Python concepts need more practice.",
      level: 'fair',
    }
  }
  return {
    message: 'Keep practising! Review the Python fundamentals to strengthen your skills.',
    level: 'needs-work',
  }
}

/**
 * AssessmentResultPage — /assessment/result/:attemptId
 *
 * Displays the assessment result fetched from the backend.
 * The result is received via React Router location.state (populated by AssessmentPage),
 * OR fetched from GET /api/attempts/student/:studentId as a fallback.
 *
 * Does NOT calculate the score — the backend owns that responsibility.
 */
const AssessmentResultPage = () => {
  const { attemptId } = useParams()
  const location       = useLocation()
  const navigate       = useNavigate()

  /* Result may arrive via navigation state */
  const navState   = location.state ?? {}
  const navResult  = navState.result  ?? null
  const assessment = navState.assessment ?? {}

  const [result, setResult]       = useState(navResult)
  const [loading, setLoading]     = useState(!navResult)
  const [loadError, setLoadError] = useState('')

  /* ── Guard: redirect to login if not authenticated ── */
  useEffect(() => {
    const user = getStoredUser()
    if (!user) {
      navigate('/login', { replace: true })
    }
  }, [navigate])

  /* ── Fetch result from backend if not received via state ── */
  useEffect(() => {
    if (navResult) return // already have result

    const fetchResult = async () => {
      const user = getStoredUser()
      if (!user) return

      try {
        setLoading(true)
        setLoadError('')
        const attempts = await getStudentAttempts(user.id)
        const found = attempts.find((a) => String(a.id) === String(attemptId))
        if (!found) {
          setLoadError('Result not found. Please try again.')
        } else {
          setResult(found)
        }
      } catch (err) {
        setLoadError('Unable to load your result. Please try again.')
        console.error('AssessmentResultPage load error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchResult()
  }, [attemptId, navResult])

  /* ── Loading state ── */
  if (loading) {
    return (
      <DashboardLayout pageTitle="Result">
        <div className="asmt-result__loading" role="status" aria-live="polite">
          <TbLoader2 size={32} className="asmt-intro__spinner" aria-hidden="true" />
          <p>Loading your result…</p>
        </div>
      </DashboardLayout>
    )
  }

  /* ── Error state ── */
  if (loadError || !result) {
    return (
      <DashboardLayout pageTitle="Result">
        <div className="asmt-result__error" role="alert">
          <TbAlertCircle size={28} aria-hidden="true" />
          <p>{loadError || 'Result not available.'}</p>
          <button
            type="button"
            className="btn btn--secondary btn--md"
            onClick={() => navigate('/dashboard')}
          >
            Back to Dashboard
          </button>
        </div>
      </DashboardLayout>
    )
  }

  /* ── Derive display values from the backend result ── */
  const score          = result?.score          ?? result?.scorePercentage ?? 0
  const correctAnswers = result?.correctAnswers  ?? result?.correct          ?? 0
  const totalQuestions = result?.totalQuestions  ?? result?.total            ?? 0
  const completedAt    = result?.completedAt     ?? null

  const scoreDisplay   = typeof score === 'number' ? Math.round(score) : score
  const { message, level } = getPerformanceInfo(Number(scoreDisplay))

  const assessmentTitle = assessment?.title ?? result?.assessment?.title ?? 'Python Fundamentals Diagnostic Assessment'
  const storedUser      = getStoredUser()
  const rawStudentId    = result?.student?.id ?? storedUser?.id ?? storedUser?.studentId ?? storedUser?.userId
  const studentId       = rawStudentId != null && rawStudentId !== '' && Number.isFinite(Number(rawStudentId))
    ? Number(rawStudentId)
    : null

  return (
    <DashboardLayout pageTitle="Result">
      <div className="asmt-result">
        <div className="asmt-result__card">

          {/* Background orbs */}
          <div className="asmt-result__orb asmt-result__orb--1" aria-hidden="true" />
          <div className="asmt-result__orb asmt-result__orb--2" aria-hidden="true" />

          {/* ── Trophy / Success Icon ── */}
          <div className={`asmt-result__icon-wrap asmt-result__icon-wrap--${level}`} aria-hidden="true">
            <TbTrophy size={40} />
          </div>

          {/* ── Heading ── */}
          <h1 className="asmt-result__heading">Assessment Completed!</h1>
          <p className="asmt-result__subtitle">{assessmentTitle}</p>

          {/* ── Score ring ── */}
          <div className={`asmt-result__score-ring asmt-result__score-ring--${level}`}>
            <span className="asmt-result__score-value">{scoreDisplay}%</span>
            <span className="asmt-result__score-label">Score</span>
          </div>

          {/* ── Performance message ── */}
          <p className={`asmt-result__message asmt-result__message--${level}`}>
            {message}
          </p>

          {/* ── Stats row ── */}
          <div className="asmt-result__stats">
            <div className="asmt-result__stat">
              <div className="asmt-result__stat-icon" aria-hidden="true">
                <TbCheck size={18} />
              </div>
              <span className="asmt-result__stat-value">{correctAnswers} / {totalQuestions}</span>
              <span className="asmt-result__stat-label">Correct Answers</span>
            </div>

            <div className="asmt-result__stat">
              <div className="asmt-result__stat-icon" aria-hidden="true">
                <TbListNumbers size={18} />
              </div>
              <span className="asmt-result__stat-value">{totalQuestions}</span>
              <span className="asmt-result__stat-label">Total Questions</span>
            </div>

            <div className="asmt-result__stat">
              <div className="asmt-result__stat-icon" aria-hidden="true">
                <TbTarget size={18} />
              </div>
              <span className="asmt-result__stat-value">{scoreDisplay}%</span>
              <span className="asmt-result__stat-label">Accuracy</span>
            </div>
          </div>

          {/* ── Completed at ── */}
          {completedAt && (
            <p className="asmt-result__completed-at">
              Completed on{' '}
              {new Date(completedAt).toLocaleDateString('en-US', {
                year:    'numeric',
                month:   'long',
                day:     'numeric',
                hour:    '2-digit',
                minute:  '2-digit',
              })}
            </p>
          )}

          {/* ── Stars row (visual flair) ── */}
          <div className="asmt-result__stars" aria-hidden="true">
            {Array.from({ length: 5 }).map((_, i) => (
              <TbStar
                key={i}
                size={22}
                className={`asmt-result__star${
                  i < Math.ceil((Number(scoreDisplay) / 100) * 5)
                    ? ' asmt-result__star--lit'
                    : ''
                }`}
              />
            ))}
          </div>

          {/* ── BKT Concept Mastery Breakdown ── */}
          {studentId && (
            <ConceptMasterySection
              studentId={studentId}
              title="Concept Mastery Analysis"
              subtitle="Updated via Bayesian Knowledge Tracing based on your assessment answers"
            />
          )}

          {/* ── CTA ── */}
          <button
            type="button"
            id="continue-learning-btn"
            className="btn btn--primary btn--lg asmt-result__cta"
            onClick={() => navigate('/dashboard')}
          >
            Continue Learning
            <TbArrowRight size={18} aria-hidden="true" />
          </button>

        </div>
      </div>
    </DashboardLayout>
  )
}

export default AssessmentResultPage
