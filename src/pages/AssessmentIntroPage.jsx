import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  TbBrain,
  TbClipboardCheck,
  TbListNumbers,
  TbArrowRight,
  TbAlertCircle,
  TbLoader2,
} from 'react-icons/tb'
import DashboardLayout from '../components/dashboard/layout/DashboardLayout'
import {
  getAssessments,
  startAttempt,
  getQuestionsBySkill,
} from '../services/api'
import {
  getSkillIdForAssessment,
  getAssessmentMetadata,
} from '../config/assessmentConfig'

/**
 * Reads the logged-in user from localStorage.
 * Returns null if the key is missing or unparseable.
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
 * AssessmentIntroPage — /assessment/:assessmentId
 *
 * Displays the assessment title, description, and meta info.
 * On "Start Assessment" click: calls the backend to create an attempt,
 * fetches the questions, then navigates to the question interface.
 */
const AssessmentIntroPage = () => {
  const { assessmentId } = useParams()
  const navigate = useNavigate()

  const [assessment, setAssessment]       = useState(null)
  const [loadError, setLoadError]         = useState('')
  const [loadingPage, setLoadingPage]     = useState(true)
  const [starting, setStarting]           = useState(false)
  const [startError, setStartError]       = useState('')

  /* ── Guard: redirect to login if not authenticated ── */
  useEffect(() => {
    const user = getStoredUser()
    if (!user) {
      navigate('/login', { replace: true })
    }
  }, [navigate])

  /* ── Load assessments from backend ── */
  useEffect(() => {
    const load = async () => {
      try {
        setLoadingPage(true)
        setLoadError('')
        const list = await getAssessments()
        const found = list.find(
          (a) => String(a.id) === String(assessmentId)
        )
        if (!found) {
          setLoadError('Assessment not found.')
        } else {
          setAssessment(found)
        }
      } catch (err) {
        setLoadError('Unable to load the assessment. Please try again.')
        console.error('AssessmentIntroPage load error:', err)
      } finally {
        setLoadingPage(false)
      }
    }
    load()
  }, [assessmentId])

  /* ── Start assessment handler ── */
  const handleStart = async () => {
    const user = getStoredUser()
    if (!user) {
      navigate('/login', { replace: true })
      return
    }

    try {
      setStarting(true)
      setStartError('')

      // 1. Identify the current assessment and resolve its skillId
      const skillId = getSkillIdForAssessment(assessment || assessmentId)

      // 2. Defensive check: do NOT make questions request if skillId is undefined or null
      if (!skillId) {
        throw new Error('Assessment skill ID is missing')
      }

      // 3. Start the attempt on backend: POST /api/attempts/start?studentId={studentId}&assessmentId={assessmentId}
      const attempt = await startAttempt(user.id, assessmentId)
      const attemptId = attempt?.id ?? attempt

      if (!attemptId) {
        throw new Error('Failed to start attempt: invalid attempt ID returned')
      }

      // 4. Load questions using: GET /api/questions/skill/{skillId}
      const questions = await getQuestionsBySkill(skillId)

      if (!questions || !Array.isArray(questions) || questions.length === 0) {
        throw new Error('No questions found for this assessment skill')
      }

      // 5. Only navigate to the question interface after questions have been successfully loaded
      navigate(`/assessment/${assessmentId}/attempt/${attemptId}`, {
        state: {
          questions,
          attemptId,
          assessment: {
            ...assessment,
            skillId,
          },
        },
      })
    } catch (err) {
      setStartError(
        err?.message || 'Something went wrong while starting the assessment.'
      )
      console.error('AssessmentIntroPage start error:', err)
    } finally {
      setStarting(false)
    }
  }

  /* ── Loading state ── */
  if (loadingPage) {
    return (
      <DashboardLayout pageTitle="Assessment">
        <div className="asmt-intro__loading" role="status" aria-live="polite">
          <TbLoader2 size={32} className="asmt-intro__spinner" aria-hidden="true" />
          <p>Loading assessment…</p>
        </div>
      </DashboardLayout>
    )
  }

  /* ── Error state ── */
  if (loadError) {
    return (
      <DashboardLayout pageTitle="Assessment">
        <div className="asmt-intro__error" role="alert">
          <TbAlertCircle size={28} aria-hidden="true" />
          <p>{loadError}</p>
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

  const meta = getAssessmentMetadata(assessmentId)
  const skillName =
    assessment?.skill?.name ??
    assessment?.skillName ??
    meta.skillName ??
    'Python Fundamentals'
  const questionCount =
    assessment?.numberOfQuestions ??
    assessment?.questionCount ??
    meta.defaultQuestionCount ??
    5
  const assessmentType =
    assessment?.assessmentType ??
    assessment?.type ??
    'DIAGNOSTIC'

  return (
    <DashboardLayout pageTitle="Assessment">
      <div className="asmt-intro">
        {/* ── Card ── */}
        <div className="asmt-intro__card">
          {/* Header orbs */}
          <div className="asmt-intro__orb asmt-intro__orb--1" aria-hidden="true" />
          <div className="asmt-intro__orb asmt-intro__orb--2" aria-hidden="true" />

          {/* Badge row */}
          <div className="asmt-intro__badges">
            <span className="badge">
              <TbClipboardCheck size={12} aria-hidden="true" />
              {assessmentType.charAt(0) + assessmentType.slice(1).toLowerCase()} Assessment
            </span>
          </div>

          {/* Title */}
          <h1 className="asmt-intro__title">{assessment?.title}</h1>

          {/* Description */}
          <p className="asmt-intro__desc">{assessment?.description}</p>

          {/* Meta pills */}
          <div className="asmt-intro__meta">
            <div className="asmt-intro__meta-item">
              <TbListNumbers size={16} aria-hidden="true" />
              <span>{questionCount} Questions</span>
            </div>
            <div className="asmt-intro__meta-item">
              <TbBrain size={16} aria-hidden="true" />
              <span>{skillName}</span>
            </div>
            <div className="asmt-intro__meta-item">
              <TbClipboardCheck size={16} aria-hidden="true" />
              <span>
                {assessmentType.charAt(0) + assessmentType.slice(1).toLowerCase()} Assessment
              </span>
            </div>
          </div>

          {/* Info box */}
          <div className="asmt-intro__info-box">
            <p className="asmt-intro__info-title">Before you begin</p>
            <ul className="asmt-intro__info-list">
              <li>Read each question carefully before selecting your answer.</li>
              <li>You can navigate back and forth between questions.</li>
              <li>Your time per question is tracked — don't worry, there's no strict time limit.</li>
              <li>You cannot retake the assessment once submitted.</li>
            </ul>
          </div>

          {/* Error */}
          {startError && (
            <div className="asmt-intro__start-error" role="alert">
              <TbAlertCircle size={16} aria-hidden="true" />
              {startError}
            </div>
          )}

          {/* CTA */}
          <button
            type="button"
            id="start-assessment-btn"
            className="btn btn--primary btn--lg asmt-intro__cta"
            onClick={handleStart}
            disabled={starting}
            aria-busy={starting}
          >
            {starting ? (
              <>
                <TbLoader2 size={18} className="asmt-intro__spinner" aria-hidden="true" />
                Starting your assessment…
              </>
            ) : (
              <>
                Start Assessment
                <TbArrowRight size={18} aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default AssessmentIntroPage
