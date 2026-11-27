import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import {
  TbArrowLeft,
  TbArrowRight,
  TbLoader2,
  TbAlertCircle,
  TbClipboardCheck,
  TbCheck,
} from 'react-icons/tb'
import DashboardLayout from '../components/dashboard/layout/DashboardLayout'
import { submitAnswer, completeAttempt } from '../services/api'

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
 * Returns the option letter keys for a question object.
 * e.g. ['A', 'B', 'C', 'D']
 */
const OPTION_KEYS = ['A', 'B', 'C', 'D']

/**
 * Safe getter: returns the option text for a given key.
 */
const getOption = (question, key) => {
  switch (key) {
    case 'A': return question.optionA ?? ''
    case 'B': return question.optionB ?? ''
    case 'C': return question.optionC ?? ''
    case 'D': return question.optionD ?? ''
    default:  return ''
  }
}

/**
 * AssessmentPage — /assessment/:assessmentId/attempt/:attemptId
 *
 * Renders one question at a time with navigation.
 * On "Finish Assessment": submits all answers, then completes the attempt,
 * then navigates to the result page.
 *
 * State is received via React Router location.state (populated by AssessmentIntroPage).
 */
const AssessmentPage = () => {
  const { assessmentId, attemptId } = useParams()
  const location  = useLocation()
  const navigate  = useNavigate()

  /* ── Received from navigation state ── */
  const navState   = location.state ?? {}
  const questions  = navState.questions
  const assessment = navState.assessment ?? {}

  /* ── Guard: if no questions in state, redirect back ── */
  useEffect(() => {
    const user = getStoredUser()
    if (!user) {
      navigate('/login', { replace: true })
      return
    }
    if (!questions || questions.length === 0) {
      // State was lost (e.g. hard refresh) — redirect to intro
      navigate(`/assessment/${assessmentId}`, { replace: true })
    }
  }, [questions, assessmentId, navigate])

  /* ── Question navigation state ── */
  const [currentIndex, setCurrentIndex] = useState(0)

  /* ── Answers map: { [questionId]: selectedOptionKey } ── */
  const [answers, setAnswers] = useState({})

  /* ── Per-question start time (for timeTakenSeconds) ── */
  const questionStartRef = useRef(Date.now())

  /* ── Time tracking per question ── */
  const questionTimesRef = useRef({}) // { [questionId]: totalSeconds }

  /* ── Submission state ── */
  const [submitting, setSubmitting]   = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [completed, setCompleted]     = useState(false)

  /* ── Reset timer when currentIndex changes ── */
  useEffect(() => {
    questionStartRef.current = Date.now()
  }, [currentIndex])

  const totalQuestions  = questions.length
  const currentQuestion = questions[currentIndex]
  const currentQId      = currentQuestion?.id

  /* ── Record elapsed time for current question ── */
  const recordTime = useCallback(() => {
    if (!currentQId) return
    const elapsed = Math.round((Date.now() - questionStartRef.current) / 1000)
    questionTimesRef.current[currentQId] =
      (questionTimesRef.current[currentQId] ?? 0) + elapsed
  }, [currentQId])

  if (!questions || questions.length === 0) {
    return (
      <DashboardLayout pageTitle="Assessment">
        <div className="asmt-q__loading" role="status">
          <TbLoader2 size={28} className="asmt-intro__spinner" aria-hidden="true" />
          <p>Loading questions…</p>
        </div>
      </DashboardLayout>
    )
  }

  const selectedAnswer  = answers[currentQId] ?? ''
  const progressPct     = Math.round(((currentIndex + 1) / totalQuestions) * 100)
  const isFirst         = currentIndex === 0
  const isLast          = currentIndex === totalQuestions - 1

  /* ── Select an answer ── */
  const handleSelectAnswer = (key) => {
    setAnswers((prev) => ({ ...prev, [currentQId]: key }))
  }

  /* ── Navigate to the next question ── */
  const handleNext = () => {
    recordTime()
    setCurrentIndex((i) => Math.min(i + 1, totalQuestions - 1))
  }

  /* ── Navigate to the previous question ── */
  const handlePrev = () => {
    recordTime()
    setCurrentIndex((i) => Math.max(i - 1, 0))
  }

  /* ── Finish assessment ── */
  const handleFinish = async () => {
    if (completed) return // prevent double submission
    recordTime()

    // Validate: at least one answer must be selected
    const answeredCount = Object.keys(answers).length
    if (answeredCount === 0) {
      setSubmitError('Please answer at least one question before finishing.')
      return
    }

    try {
      setSubmitting(true)
      setSubmitError('')

      // Submit each answered question's answer sequentially
      for (const question of questions) {
        const qId     = question.id
        const chosen  = answers[qId]
        if (!chosen) continue // skip unanswered questions gracefully

        const timeTaken = questionTimesRef.current[qId] ?? 0

        await submitAnswer({
          attemptId:       Number(attemptId),
          questionId:      qId,
          selectedAnswer:  chosen,
          timeTakenSeconds: timeTaken,
        })
      }

      // Complete the attempt
      const result = await completeAttempt(attemptId)

      setCompleted(true)

      // Navigate to result page
      navigate(`/assessment/result/${attemptId}`, {
        state: { result, assessment },
      })
    } catch (err) {
      setSubmitError(
        err?.message || 'Something went wrong while submitting your assessment.'
      )
      console.error('AssessmentPage finish error:', err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <DashboardLayout pageTitle="Assessment">
      <div className="asmt-q">
        <div className="asmt-q__card">

          {/* ── Header ── */}
          <div className="asmt-q__header">
            <div className="asmt-q__header-left">
              <TbClipboardCheck size={18} className="asmt-q__header-icon" aria-hidden="true" />
              <span className="asmt-q__header-title">
                {assessment?.title ?? 'Python Fundamentals Diagnostic'}
              </span>
            </div>
            <span className="asmt-q__header-counter">
              Question {currentIndex + 1} of {totalQuestions}
            </span>
          </div>

          {/* ── Progress bar ── */}
          <div className="asmt-q__progress-wrap">
            <div
              className="asmt-q__progress-track"
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Assessment progress: ${progressPct}%`}
            >
              <div
                className="asmt-q__progress-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="asmt-q__progress-pct" aria-hidden="true">
              {progressPct}%
            </span>
          </div>

          {/* ── Difficulty badge (optional) ── */}
          {currentQuestion?.difficulty && (
            <div className="asmt-q__difficulty-row">
              <span className={`asmt-q__difficulty asmt-q__difficulty--${currentQuestion.difficulty?.toLowerCase()}`}>
                {currentQuestion.difficulty}
              </span>
            </div>
          )}

          {/* ── Question text ── */}
          <div className="asmt-q__question-block">
            <p className="asmt-q__question-num">Question {currentIndex + 1}</p>
            <h2 className="asmt-q__question-text">{currentQuestion?.questionText}</h2>
          </div>

          {/* ── Answer options ── */}
          <div className="asmt-q__options" role="radiogroup" aria-label="Answer options">
            {OPTION_KEYS.map((key) => {
              const text      = getOption(currentQuestion, key)
              const isSelected = selectedAnswer === key
              return (
                <button
                  key={key}
                  type="button"
                  id={`option-${key}`}
                  role="radio"
                  aria-checked={isSelected}
                  className={`asmt-q__option${isSelected ? ' asmt-q__option--selected' : ''}`}
                  onClick={() => handleSelectAnswer(key)}
                >
                  <span className="asmt-q__option-key" aria-hidden="true">{key}</span>
                  <span className="asmt-q__option-text">{text}</span>
                  {isSelected && (
                    <TbCheck size={16} className="asmt-q__option-check" aria-hidden="true" />
                  )}
                </button>
              )
            })}
          </div>

          {/* ── Error message ── */}
          {submitError && (
            <div className="asmt-q__error" role="alert">
              <TbAlertCircle size={16} aria-hidden="true" />
              {submitError}
            </div>
          )}

          {/* ── Navigation buttons ── */}
          <div className="asmt-q__nav">
            <button
              type="button"
              className="btn btn--secondary btn--md"
              onClick={handlePrev}
              disabled={isFirst || submitting}
              aria-label="Previous question"
            >
              <TbArrowLeft size={16} aria-hidden="true" />
              Previous
            </button>

            {isLast ? (
              <button
                type="button"
                id="finish-assessment-btn"
                className="btn btn--primary btn--md asmt-q__finish-btn"
                onClick={handleFinish}
                disabled={submitting || completed}
                aria-busy={submitting}
              >
                {submitting ? (
                  <>
                    <TbLoader2 size={16} className="asmt-intro__spinner" aria-hidden="true" />
                    Submitting your assessment…
                  </>
                ) : (
                  <>
                    Finish Assessment
                    <TbClipboardCheck size={16} aria-hidden="true" />
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn--primary btn--md"
                onClick={handleNext}
                disabled={submitting}
                aria-label="Next question"
              >
                Next
                <TbArrowRight size={16} aria-hidden="true" />
              </button>
            )}
          </div>

          {/* ── Answered indicator dots ── */}
          <div className="asmt-q__dots" aria-label="Question answer status">
            {questions.map((q, idx) => (
              <button
                key={q.id}
                type="button"
                className={`asmt-q__dot${
                  answers[q.id] ? ' asmt-q__dot--answered' : ''
                }${idx === currentIndex ? ' asmt-q__dot--current' : ''}`}
                onClick={() => {
                  recordTime()
                  setCurrentIndex(idx)
                }}
                aria-label={`Go to question ${idx + 1}${answers[q.id] ? ' (answered)' : ''}`}
                aria-current={idx === currentIndex ? 'true' : undefined}
                disabled={submitting}
              >
                {idx + 1}
              </button>
            ))}
          </div>

        </div>
      </div>
    </DashboardLayout>
  )
}

export default AssessmentPage
