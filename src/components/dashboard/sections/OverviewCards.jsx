import { useEffect, useState } from 'react'
import {
  TbBook2,
  TbChartBar,
  TbFlame,
  TbTrophy,
} from 'react-icons/tb'
import { getStudentAttempts, getStudentMastery, getLearnerProfile } from '../../../services/api'

const ICON_MAP = {
  book:   TbBook2,
  chart:  TbChartBar,
  flame:  TbFlame,
  trophy: TbTrophy,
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
 * OverviewCards — 4 summary stat cards derived from real backend data.
 *
 * Fetches:
 *   GET /api/attempts/student/{studentId}  → assessments taken, best score
 *   GET /api/bkt/student/{studentId}       → concepts tracked
 */
const OverviewCards = () => {
  const [stats, setStats]     = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const studentId = getStoredStudentId()
    if (!studentId) {
      setLoading(false)
      return
    }

    Promise.allSettled([
      getStudentAttempts(studentId),
      getStudentMastery(studentId),
      getLearnerProfile(studentId),
    ]).then(([attemptsRes, masteryRes, profileRes]) => {
      const attempts = attemptsRes.status === 'fulfilled'
        ? (Array.isArray(attemptsRes.value) ? attemptsRes.value : [])
        : []

      const masteries = masteryRes.status === 'fulfilled'
        ? (Array.isArray(masteryRes.value) ? masteryRes.value : [])
        : []

      const profile = profileRes.status === 'fulfilled' ? profileRes.value : null
      const completedLessons = profile?.totalCompleted ?? 0

      // Only count completed formal assessments (exclude PRACTICE sessions)
      const completedAttempts = attempts.filter(
        a => a.completedAt && a.assessment?.type?.toUpperCase() !== 'PRACTICE'
      )
      const assessmentCount = completedAttempts.length

      // Best score across all completed attempts
      const bestScore = completedAttempts.length > 0
        ? Math.max(...completedAttempts.map(a => a.score ?? 0))
        : null

      // Average mastery across all concepts
      const avgMastery = masteries.length > 0
        ? Math.round(
            masteries.reduce((sum, m) => {
              const pct = m.masteryPercentage ?? (m.masteryProbability != null ? m.masteryProbability * 100 : 0)
              return sum + pct
            }, 0) / masteries.length
          )
        : null

      const strongCount = masteries.filter(m => {
        const pct = m.masteryPercentage ?? (m.masteryProbability != null ? m.masteryProbability * 100 : 0)
        return pct >= 70
      }).length

      setStats({ assessmentCount, bestScore, avgMastery, strongCount, conceptCount: masteries.length, completedLessons })
    }).finally(() => {
      setLoading(false)
    })
  }, [])

  const cards = stats
    ? [
        {
          id: 'assessments',
          iconName: 'book',
          color: 'blue',
          value: stats.assessmentCount,
          label: 'Assessments Taken',
          subValue: stats.assessmentCount === 0 ? 'No attempts yet' : `${stats.completedLessons} lessons completed`,
        },
        {
          id: 'score',
          iconName: 'trophy',
          color: 'yellow',
          value: stats.bestScore != null ? `${stats.bestScore}%` : '—',
          label: 'Best Score',
          subValue: stats.bestScore != null ? 'Personal best' : 'No attempts yet',
        },
        {
          id: 'mastery',
          iconName: 'chart',
          color: 'purple',
          value: stats.avgMastery != null ? `${stats.avgMastery}%` : '—',
          label: 'Average Mastery',
          subValue: stats.conceptCount > 0 ? `Across ${stats.conceptCount} concepts` : 'No data yet',
        },
        {
          id: 'strong',
          iconName: 'flame',
          color: 'green',
          value: stats.strongCount,
          label: 'Strong Concepts',
          subValue: stats.conceptCount > 0 ? `70%+ mastery` : 'Take an assessment',
        },
      ]
    : []

  if (loading) {
    return (
      <section className="db-overview" aria-labelledby="overview-heading">
        <h2 id="overview-heading" className="db-section-title">Your Statistics</h2>
        <div className="db-overview__grid" role="list">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="db-overview__card db-overview__card--blue" role="listitem">
              <div className="concept-mastery__skeleton-row" style={{ height: '60px', borderRadius: '8px' }} />
            </div>
          ))}
        </div>
      </section>
    )
  }

  return (
    <section className="db-overview" aria-labelledby="overview-heading">
      <h2 id="overview-heading" className="db-section-title">
        Your Statistics
      </h2>

      <div className="db-overview__grid" role="list">
        {cards.map((stat) => {
          const Icon = ICON_MAP[stat.iconName] ?? TbBook2
          return (
            <div
              key={stat.id}
              className={`db-overview__card db-overview__card--${stat.color}`}
              role="listitem"
            >
              <div className="db-overview__card-icon" aria-hidden="true">
                <Icon size={20} />
              </div>
              <div className="db-overview__card-body">
                <span className="db-overview__card-value">{stat.value}</span>
                <span className="db-overview__card-label">{stat.label}</span>
                {stat.subValue && (
                  <span className="db-overview__card-sub">{stat.subValue}</span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default OverviewCards
