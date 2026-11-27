import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  TbChartBar,
  TbRefresh,
  TbTrophy,
  TbCheck,
  TbX,
  TbBrain,
  TbArrowRight,
  TbAlertCircle,
  TbBook2,
  TbCode,
} from 'react-icons/tb'
import DashboardLayout from '../components/dashboard/layout/DashboardLayout'
import {
  getStudentAttempts,
  getStudentMastery,
  getStudentContentInteractions,
  getLearnerProfile,
} from '../services/api'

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

const formatDate = (str) => {
  if (!str) return '—'
  try {
    return new Date(str).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
    })
  } catch {
    return '—'
  }
}

/**
 * Simple inline bar chart row (no external chart library required).
 */
const MasteryBar = ({ label, pct, mod }) => (
  <div className="prog-page__bar-row">
    <span className="prog-page__bar-label">{label}</span>
    <div className="prog-page__bar-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${label}: ${pct}%`}>
      <div
        className={`prog-page__bar-fill prog-page__bar-fill--${mod}`}
        style={{ width: `${Math.min(100, Math.max(3, pct))}%` }}
      />
    </div>
    <span className="prog-page__bar-pct">{pct}%</span>
  </div>
)

/**
 * ProgressPage — /progress
 *
 * Shows:
 *   - Assessment history table
 *   - Concept mastery bars from BKT
 *   - Summary statistics (best score, total correct, avg mastery)
 */
const ProgressPage = () => {
  const navigate = useNavigate()

  const [attempts, setAttempts]         = useState([])
  const [practiceList, setPracticeList] = useState([])
  const [masteries, setMasteries]       = useState([])
  const [interactions, setInteractions] = useState([])
  const [xgboostInfo, setXgboostInfo]   = useState(null)
  const [loading, setLoading]           = useState(true)
  const [error, setError]               = useState(null)

  const fetchData = async () => {
    const studentId = getStoredStudentId()
    if (!studentId) {
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const [aData, mData, iData, pData] = await Promise.all([
        getStudentAttempts(studentId),
        getStudentMastery(studentId),
        getStudentContentInteractions(studentId).catch(() => []),
        getLearnerProfile(studentId).catch(() => null),
      ])

      const allCompleted = (Array.isArray(aData) ? aData : [])
        .filter(a => a.completedAt)
        .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))

      const formal = allCompleted.filter(
        a => a.assessment?.type?.toUpperCase() !== 'PRACTICE'
      )
      const practice = allCompleted.filter(
        a => a.assessment?.type?.toUpperCase() === 'PRACTICE'
      )

      setAttempts(formal)
      setPracticeList(practice)
      setMasteries(Array.isArray(mData) ? mData : [])
      setInteractions(Array.isArray(iData) ? iData : [])
      setXgboostInfo(pData?.xgboost ?? null)
    } catch (err) {
      setError(err?.message || 'Unable to load progress data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  /* ── Summary statistics (formal assessments vs practice) ── */
  const bestScore       = attempts.length > 0 ? Math.max(...attempts.map(a => a.score ?? 0)) : null
  const avgScore        = attempts.length > 0
    ? Math.round(attempts.reduce((s, a) => s + (a.score ?? 0), 0) / attempts.length)
    : null
  const totalCorrect    = attempts.reduce((s, a) => s + (a.correctAnswers ?? 0), 0)
  const totalAnswered   = attempts.reduce((s, a) => s + (a.totalQuestions ?? 0), 0)
  const completedLessons = interactions.filter(i => i.completed)
  const avgMastery      = masteries.length > 0
    ? Math.round(masteries.reduce((s, m) => {
        const pct = m.masteryPercentage ?? (m.masteryProbability != null ? m.masteryProbability * 100 : 0)
        return s + pct
      }, 0) / masteries.length)
    : null

  const getMasteryMod = (pct) => {
    if (pct >= 70) return 'strong'
    if (pct >= 40) return 'improving'
    return 'attention'
  }

  return (
    <DashboardLayout pageTitle="Progress">
      <div className="prog-page">

        {/* Header */}
        <div className="lp-page__header">
          <div>
            <h1 className="lp-page__title">
              <TbChartBar size={24} aria-hidden="true" />
              My Progress
            </h1>
            <p className="lp-page__sub">
              Assessment history and Bayesian Knowledge Tracing mastery overview
            </p>
          </div>
          <button type="button" className="btn btn--secondary btn--sm" onClick={fetchData}>
            <TbRefresh size={15} /> Refresh
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="db-knowledge__loading" aria-busy="true">
            <div className="concept-mastery__skeleton-row" style={{ height: '80px', borderRadius: '12px', marginBottom: '1rem' }} />
            <div className="concept-mastery__skeleton-row" style={{ height: '200px', borderRadius: '12px' }} />
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="concept-mastery__error" role="alert">
            <div className="concept-mastery__error-content">
              <TbAlertCircle size={20} className="concept-mastery__error-icon" aria-hidden="true" />
              <div>
                <p className="concept-mastery__error-title">Unable to load progress</p>
                <p className="concept-mastery__error-desc">{error}</p>
              </div>
            </div>
            <button type="button" className="btn btn--secondary btn--sm" onClick={fetchData}>
              <TbRefresh size={14} /> Retry
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* ── Summary cards ── */}
            <div className="prog-page__summary">
              <div className="prog-page__stat-card">
                <div className="prog-page__stat-icon" aria-hidden="true"><TbTrophy size={22} /></div>
                <span className="prog-page__stat-value">{bestScore != null ? `${bestScore}%` : '—'}</span>
                <span className="prog-page__stat-label">Best Score</span>
              </div>
              <div className="prog-page__stat-card">
                <div className="prog-page__stat-icon" aria-hidden="true"><TbChartBar size={22} /></div>
                <span className="prog-page__stat-value">{avgScore != null ? `${avgScore}%` : '—'}</span>
                <span className="prog-page__stat-label">Avg. Score</span>
              </div>
              <div className="prog-page__stat-card">
                <div className="prog-page__stat-icon" aria-hidden="true"><TbCheck size={22} /></div>
                <span className="prog-page__stat-value">{totalCorrect}/{totalAnswered}</span>
                <span className="prog-page__stat-label">Correct Answers</span>
              </div>
              <div className="prog-page__stat-card">
                <div className="prog-page__stat-icon" aria-hidden="true"><TbBrain size={22} /></div>
                <span className="prog-page__stat-value">{avgMastery != null ? `${avgMastery}%` : '—'}</span>
                <span className="prog-page__stat-label">Avg. Mastery</span>
              </div>
              <div className="prog-page__stat-card">
                <div className="prog-page__stat-icon" aria-hidden="true"><TbBook2 size={22} /></div>
                <span className="prog-page__stat-value">{completedLessons.length}</span>
                <span className="prog-page__stat-label">Completed Lessons</span>
              </div>
            </div>

            {xgboostInfo && (
              <div className="recs-page__info-box" style={{ marginBottom: '1.5rem' }}>
                <h3>AI Knowledge &amp; Prediction Signals</h3>
                <p>
                  <strong>Primary Signal:</strong> {xgboostInfo.primarySignal || 'BKT'} ·{' '}
                  <strong>ML Service:</strong> {xgboostInfo.serviceReachable ? 'Connected' : 'Offline'} ·{' '}
                  {xgboostInfo.note}
                </p>
              </div>
            )}

            {/* ── Concept mastery section ── */}
            <section className="prog-page__section" aria-labelledby="mastery-heading">
              <h2 id="mastery-heading" className="db-section-title">
                <TbBrain size={18} aria-hidden="true" />
                Concept Mastery (BKT)
              </h2>

              {masteries.length === 0 ? (
                <div className="concept-mastery__empty">
                  <div className="concept-mastery__empty-icon" aria-hidden="true"><TbBrain size={28} /></div>
                  <h3 className="concept-mastery__empty-title">No Mastery Data Yet</h3>
                  <p className="concept-mastery__empty-desc">
                    Take the diagnostic assessment to start tracking your concept mastery.
                  </p>
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    style={{ marginTop: '0.75rem' }}
                    onClick={() => navigate('/assessment/2')}
                  >
                    Take Diagnostic
                    <TbArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="prog-page__mastery-list">
                  {masteries.map(m => {
                    const pct = Math.round(
                      m.masteryPercentage ??
                      (m.masteryProbability != null ? m.masteryProbability * 100 : 0)
                    )
                    const mod = getMasteryMod(pct)
                    return (
                      <MasteryBar
                        key={m.conceptId ?? m.conceptName}
                        label={m.conceptName || `Concept #${m.conceptId}`}
                        pct={pct}
                        mod={mod}
                      />
                    )
                  })}
                </div>
              )}
            </section>

            {/* ── Assessment history ── */}
            <section className="prog-page__section" aria-labelledby="history-heading">
              <h2 id="history-heading" className="db-section-title">
                <TbChartBar size={18} aria-hidden="true" />
                Assessment History
              </h2>

              {attempts.length === 0 ? (
                <div className="concept-mastery__empty">
                  <div className="concept-mastery__empty-icon" aria-hidden="true"><TbChartBar size={28} /></div>
                  <h3 className="concept-mastery__empty-title">No Assessments Completed</h3>
                  <p className="concept-mastery__empty-desc">
                    Complete your first assessment to see your history here.
                  </p>
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    style={{ marginTop: '0.75rem' }}
                    onClick={() => navigate('/assessment/2')}
                  >
                    Start Assessment
                    <TbArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="prog-page__table-wrap">
                  <table className="prog-page__table" aria-label="Assessment history">
                    <thead>
                      <tr>
                        <th scope="col">Assessment</th>
                        <th scope="col">Score</th>
                        <th scope="col">Correct</th>
                        <th scope="col">Total</th>
                        <th scope="col">Completed</th>
                        <th scope="col">Result</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attempts.map(a => {
                        const passed = (a.score ?? 0) >= 50
                        return (
                          <tr key={a.id}>
                            <td>{a.assessment?.title ?? 'Assessment'}</td>
                            <td><strong>{a.score ?? 0}%</strong></td>
                            <td>{a.correctAnswers ?? 0}</td>
                            <td>{a.totalQuestions ?? 0}</td>
                            <td>{formatDate(a.completedAt)}</td>
                            <td>
                              <span className={`prog-page__result-badge prog-page__result-badge--${passed ? 'pass' : 'fail'}`}>
                                {passed
                                  ? <><TbCheck size={12} /> Pass</>
                                  : <><TbX size={12} /> Needs Work</>
                                }
                              </span>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* ── Practice activity ── */}
            <section className="prog-page__section" aria-labelledby="practice-heading">
              <h2 id="practice-heading" className="db-section-title">
                <TbCode size={18} aria-hidden="true" />
                Practice Activity ({practiceList.length} {practiceList.length === 1 ? 'submission' : 'submissions'})
              </h2>

              {practiceList.length === 0 ? (
                <div className="concept-mastery__empty">
                  <div className="concept-mastery__empty-icon" aria-hidden="true"><TbCode size={28} /></div>
                  <h3 className="concept-mastery__empty-title">No Practice Submissions Yet</h3>
                  <p className="concept-mastery__empty-desc">
                    Practice individual Python concepts to build fluency and update your BKT mastery.
                  </p>
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    style={{ marginTop: '0.75rem' }}
                    onClick={() => navigate('/practice?conceptId=1')}
                  >
                    Start Practice
                    <TbArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="prog-page__table-wrap">
                  <table className="prog-page__table" aria-label="Practice activity">
                    <thead>
                      <tr>
                        <th scope="col">Session</th>
                        <th scope="col">Result</th>
                        <th scope="col">Completed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {practiceList.slice(0, 10).map(p => {
                        const passed = (p.correctAnswers ?? 0) > 0
                        return (
                          <tr key={p.id}>
                            <td>{p.assessment?.title ?? 'Python Practice'}</td>
                            <td>
                              <span className={`prog-page__result-badge prog-page__result-badge--${passed ? 'pass' : 'fail'}`}>
                                {passed ? <><TbCheck size={12} /> Correct</> : <><TbX size={12} /> Incorrect</>}
                              </span>
                            </td>
                            <td>{formatDate(p.completedAt)}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* ── Completed lessons ── */}
            <section className="prog-page__section" aria-labelledby="lessons-heading">
              <h2 id="lessons-heading" className="db-section-title">
                <TbBook2 size={18} aria-hidden="true" />
                Completed Lessons ({completedLessons.length})
              </h2>

              {completedLessons.length === 0 ? (
                <div className="concept-mastery__empty">
                  <div className="concept-mastery__empty-icon" aria-hidden="true"><TbBook2 size={28} /></div>
                  <h3 className="concept-mastery__empty-title">No Lessons Completed Yet</h3>
                  <p className="concept-mastery__empty-desc">
                    Open a lesson from your recommendations or the Lessons library and mark it complete.
                  </p>
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    style={{ marginTop: '0.75rem' }}
                    onClick={() => navigate('/lessons')}
                  >
                    Browse Lessons
                    <TbArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="prog-page__table-wrap">
                  <table className="prog-page__table" aria-label="Completed lessons">
                    <thead>
                      <tr>
                        <th scope="col">Lesson</th>
                        <th scope="col">Concept</th>
                        <th scope="col">Views</th>
                        <th scope="col">Completed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {completedLessons.map(item => (
                        <tr key={item.contentId}>
                          <td>
                            <button
                              type="button"
                              className="btn btn--secondary btn--sm"
                              onClick={() => navigate(`/lessons/${item.contentId}`)}
                            >
                              {item.contentTitle}
                            </button>
                          </td>
                          <td>{item.conceptName}</td>
                          <td>{item.viewCount}</td>
                          <td>{formatDate(item.completedAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

      </div>
    </DashboardLayout>
  )
}

export default ProgressPage
