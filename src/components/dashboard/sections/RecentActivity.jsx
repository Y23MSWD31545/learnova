import { useEffect, useState } from 'react'
import {
  TbClipboardCheck,
  TbKeyboard,
  TbBrain,
} from 'react-icons/tb'
import { getStudentAttempts } from '../../../services/api'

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

const formatRelativeTime = (dateStr) => {
  if (!dateStr) return 'Recently'
  const date = new Date(dateStr)
  if (Number.isNaN(date.getTime())) return 'Recently'
  const diff = Date.now() - date.getTime()
  const mins  = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days  = Math.floor(diff / 86400000)
  if (mins < 1)  return 'Just now'
  if (mins < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7)  return `${days}d ago`
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

/**
 * RecentActivity — timeline of the student's recent assessment attempts.
 *
 * Fetches GET /api/attempts/student/{studentId} and renders
 * the 5 most recent completed attempts.
 */
const RecentActivity = () => {
  const [activities, setActivities] = useState([])
  const [loading, setLoading]       = useState(true)

  useEffect(() => {
    const studentId = getStoredStudentId()
    if (!studentId) {
      setLoading(false)
      return
    }

    getStudentAttempts(studentId)
      .then(attempts => {
        const sorted = (Array.isArray(attempts) ? attempts : [])
          .filter(a => a.completedAt && a.assessment?.type?.toUpperCase() !== 'PRACTICE')
          .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
          .slice(0, 5)
          .map(a => ({
            id:     a.id,
            type:   'assessment',
            label:  a.assessment?.title ?? 'Assessment',
            detail: `Score: ${a.score ?? 0}%  ·  ${a.correctAnswers ?? 0}/${a.totalQuestions ?? 0} correct`,
            time:   formatRelativeTime(a.completedAt),
          }))

        setActivities(sorted)
      })
      .catch(() => {
        // Silently fail for activity — it's secondary info
        setActivities([])
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <section className="db-activity" aria-labelledby="activity-heading">
      <h2 id="activity-heading" className="db-section-title">
        Recent Activity
      </h2>

      {loading && (
        <div className="db-knowledge__loading" aria-busy="true">
          <div className="concept-mastery__skeleton-row" />
          <div className="concept-mastery__skeleton-row" />
          <div className="concept-mastery__skeleton-row" />
        </div>
      )}

      {!loading && activities.length === 0 && (
        <div className="concept-mastery__empty" style={{ padding: '1.5rem' }}>
          <div className="concept-mastery__empty-icon" aria-hidden="true">
            <TbBrain size={24} />
          </div>
          <h3 className="concept-mastery__empty-title" style={{ fontSize: '0.9rem' }}>
            No Activity Yet
          </h3>
          <p className="concept-mastery__empty-desc" style={{ fontSize: '0.8rem' }}>
            Complete an assessment to see your recent activity here.
          </p>
        </div>
      )}

      {!loading && activities.length > 0 && (
        <ol className="db-activity__list" aria-label="Recent learning activity">
          {activities.map((item, idx) => (
            <li key={item.id} className="db-activity__item">
              {idx < activities.length - 1 && (
                <div className="db-activity__connector" aria-hidden="true" />
              )}

              <div className={`db-activity__dot db-activity__dot--assessment`} aria-hidden="true">
                {item.type === 'assessment' ? (
                  <TbClipboardCheck size={13} />
                ) : (
                  <TbKeyboard size={13} />
                )}
              </div>

              <div className="db-activity__content">
                <span className="db-activity__label">{item.label}</span>
                <span className="db-activity__detail">{item.detail}</span>
              </div>

              <time
                className="db-activity__time"
                dateTime={item.time}
                aria-label={item.time}
              >
                {item.time}
              </time>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

export default RecentActivity
