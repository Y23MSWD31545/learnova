import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { TbArrowRight, TbClock, TbFlame } from 'react-icons/tb'
import { getHybridRecommendations, recordContentView } from '../../../services/api'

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
 * NextActionSection — "What should I do next?" highlighted CTA.
 *
 * Dynamically fetches the top hybrid recommendation for the logged-in student.
 * Falls back to a diagnostic assessment prompt when no mastery data exists yet.
 */
const NextActionSection = () => {
  const navigate = useNavigate()
  const [nextRec, setNextRec] = useState(null)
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
        const unviewed = list.find((item) => !item.alreadyViewed) ?? list[0] ?? null
        setNextRec(unviewed)
      })
      .catch(() => setNextRec(null))
      .finally(() => setLoading(false))
  }, [studentId])

  const handleAction = async () => {
    if (!nextRec) {
      navigate('/assessment/2')
      return
    }
    if (studentId && nextRec.id) {
      recordContentView(nextRec.id, studentId).catch(() => {})
    }
    if (nextRec.contentType === 'EXERCISE' || nextRec.contentUrl?.startsWith('/practice')) {
      navigate(nextRec.contentUrl || `/practice?conceptId=${nextRec.conceptId}`)
    } else {
      navigate(`/lessons/${nextRec.id}`)
    }
  }

  if (loading) {
    return (
      <section className="db-next" aria-labelledby="next-heading">
        <div className="db-next__inner">
          <div className="concept-mastery__skeleton-row" style={{ height: '120px', borderRadius: '10px' }} />
        </div>
      </section>
    )
  }

  const title = nextRec ? nextRec.title : 'Take Python Diagnostic Assessment'
  const description = nextRec
    ? nextRec.reason
    : 'Complete the diagnostic assessment so Learnova can map your concept mastery and recommend personalised lessons.'
  const estimatedTime = nextRec?.estimatedMinutes ? `${nextRec.estimatedMinutes} min` : '10 min'
  const difficulty = nextRec?.difficulty
    ? nextRec.difficulty.charAt(0) + nextRec.difficulty.slice(1).toLowerCase()
    : 'Diagnostic'
  const ctaLabel = nextRec
    ? nextRec.contentType === 'EXERCISE'
      ? 'Start Exercise'
      : 'Open Lesson'
    : 'Start Assessment'

  return (
    <section className="db-next" aria-labelledby="next-heading">
      <div className="db-next__inner">
        <p className="db-next__eyebrow">
          <TbArrowRight size={14} aria-hidden="true" />
          Your next recommended action
        </p>

        <h2 id="next-heading" className="db-next__title">
          {title}
        </h2>

        <p className="db-next__desc">{description}</p>

        <div className="db-next__meta">
          <span className="db-next__meta-item">
            <TbClock size={13} aria-hidden="true" />
            {estimatedTime}
          </span>
          <span className="db-next__meta-item">
            <TbFlame size={13} aria-hidden="true" />
            {difficulty}
          </span>
        </div>

        <button
          type="button"
          className="btn btn--primary btn--md db-next__cta"
          onClick={handleAction}
        >
          {ctaLabel}
          <TbArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}

export default NextActionSection
