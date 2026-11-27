import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  TbBook2,
  TbCode,
  TbCheck,
  TbLoader2,
  TbAlertCircle,
  TbBrain,
  TbClock,
  TbStar,
  TbList,
} from 'react-icons/tb'
import DashboardLayout from '../components/dashboard/layout/DashboardLayout'

const BASE_URL = 'http://localhost:8080'

const getStoredStudentId = () => {
  try {
    const raw = localStorage.getItem('learnovaUser')
    if (!raw) return null
    const parsed = JSON.parse(raw)
    const rawId = parsed?.id ?? parsed?.studentId ?? parsed?.userId ?? null
    if (rawId == null) return null
    const num = Number(rawId)
    return Number.isFinite(num) && num > 0 ? num : null
  } catch {
    return null
  }
}

const CONCEPT_NAMES = {
  1: 'Variables and Assignment',
  2: 'Python Operators',
  3: 'Python Data Types',
  4: 'Loops and Iteration',
}

const DIFFICULTY_COLORS = {
  BEGINNER:     'green',
  INTERMEDIATE: 'blue',
  ADVANCED:     'purple',
}

const ContentTypeIcon = ({ type, size = 18 }) => {
  if (type === 'EXERCISE') return <TbCode size={size} />
  if (type === 'LESSON') return <TbBook2 size={size} />
  return <TbBook2 size={size} />
}

/**
 * Simple markdown-like renderer for the content field.
 * Renders headings, code blocks, tables, lists, and paragraphs.
 */
const ContentRenderer = ({ content }) => {
  if (!content) return null

  const lines = content.split('\n')
  const elements = []
  let i = 0
  let key = 0

  while (i < lines.length) {
    const line = lines[i]

    // Code block
    if (line.trim().startsWith('```')) {
      const codeLines = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i])
        i++
      }
      elements.push(
        <pre key={key++} className="lesson-content__code">
          <code>{codeLines.join('\n')}</code>
        </pre>
      )
      i++ // skip closing ```
      continue
    }

    // Heading levels
    const h3Match = line.match(/^### (.+)/)
    const h2Match = line.match(/^## (.+)/)
    if (h2Match) {
      elements.push(<h2 key={key++} className="lesson-content__h2">{h2Match[1]}</h2>)
      i++; continue
    }
    if (h3Match) {
      elements.push(<h3 key={key++} className="lesson-content__h3">{h3Match[1]}</h3>)
      i++; continue
    }

    // Table
    if (line.trim().startsWith('|')) {
      const tableLines = []
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i])
        i++
      }
      const rows = tableLines.filter(l => !l.match(/^\|[-| ]+\|$/))
      elements.push(
        <div key={key++} className="lesson-content__table-wrap">
          <table className="lesson-content__table">
            <tbody>
              {rows.map((row, ri) => {
                const cells = row.split('|').filter((_, ci) => ci > 0 && ci < row.split('|').length - 1)
                return (
                  <tr key={ri}>
                    {cells.map((cell, ci) =>
                      ri === 0
                        ? <th key={ci}>{cell.trim()}</th>
                        : <td key={ci}>{cell.trim()}</td>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )
      continue
    }

    // List items
    if (line.match(/^[-*] /)) {
      const listItems = []
      while (i < lines.length && lines[i].match(/^[-*] /)) {
        listItems.push(lines[i].replace(/^[-*] /, ''))
        i++
      }
      elements.push(
        <ul key={key++} className="lesson-content__list">
          {listItems.map((item, li) => <li key={li}>{item}</li>)}
        </ul>
      )
      continue
    }

    // Empty line
    if (line.trim() === '') {
      i++; continue
    }

    // Paragraph
    elements.push(<p key={key++} className="lesson-content__p">{line}</p>)
    i++
  }

  return <div className="lesson-content">{elements}</div>
}

/**
 * LessonsPage — /lessons and /lessons/:contentId
 *
 * Shows all learning content grouped by concept on the left,
 * and displays the selected content's full text on the right.
 * Tracks content views and completions.
 */
const LessonsPage = () => {
  const { contentId } = useParams()
  const navigate = useNavigate()

  const studentId = getStoredStudentId()

  const [allContent, setAllContent]       = useState([])
  const [selected, setSelected]           = useState(null)
  const [loading, setLoading]             = useState(true)
  const [error, setError]                 = useState('')
  const [completing, setCompleting]       = useState(false)
  const [completed, setCompleted]         = useState(false)
  const [completedIds, setCompletedIds]   = useState(new Set())
  const [sidebarOpen, setSidebarOpen]     = useState(true)

  // Load all content
  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError('')
      try {
        const res = await fetch(`${BASE_URL}/api/content`)
        if (!res.ok) throw new Error('Failed to load lessons.')
        const data = await res.json()
        setAllContent(Array.isArray(data) ? data : [])
      } catch (err) {
        setError(err.message || 'Unable to load lessons.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // Load student interactions
  useEffect(() => {
    if (!studentId) return
    const loadInteractions = async () => {
      try {
        const res = await fetch(`${BASE_URL}/api/content/interactions/${studentId}`)
        if (res.ok) {
          const data = await res.json()
          const cIds = new Set(data.filter(i => i.completed).map(i => i.contentId))
          setCompletedIds(cIds)
        }
      } catch {
        // non-critical
      }
    }
    loadInteractions()
  }, [studentId])

  const recordView = useCallback(async (item) => {
    if (!studentId) return
    try {
      await fetch(`${BASE_URL}/api/content/${item.id}/view?studentId=${studentId}`, {
        method: 'POST',
      })
    } catch {
      // non-critical
    }
  }, [studentId])

  const selectContent = useCallback(async (item) => {
    setSelected(item)
    setCompleted(completedIds.has(item.id))
    navigate(`/lessons/${item.id}`, { replace: true })
    await recordView(item)
  }, [completedIds, navigate, recordView])

  // Auto-select content from URL param
  useEffect(() => {
    if (!contentId || allContent.length === 0) return
    const found = allContent.find(c => String(c.id) === String(contentId))
    if (found) {
      selectContent(found)
    }
  }, [contentId, allContent, selectContent])

  const handleComplete = async () => {
    if (!studentId || !selected || completing) return
    setCompleting(true)
    try {
      const res = await fetch(
        `${BASE_URL}/api/content/${selected.id}/complete?studentId=${studentId}`,
        { method: 'POST' }
      )
      if (res.ok) {
        setCompleted(true)
        setCompletedIds(prev => new Set([...prev, selected.id]))
      }
    } catch {
      // non-critical
    } finally {
      setCompleting(false)
    }
  }

  // Group content by concept
  const grouped = {}
  allContent.forEach(item => {
    const conceptId = item.concept?.id ?? item.conceptId
    const conceptName = item.concept?.name ?? CONCEPT_NAMES[conceptId] ?? `Concept ${conceptId}`
    if (!grouped[conceptId]) {
      grouped[conceptId] = { name: conceptName, items: [] }
    }
    grouped[conceptId].items.push(item)
  })

  const conceptIds = Object.keys(grouped).sort((a, b) => Number(a) - Number(b))

  return (
    <DashboardLayout pageTitle="Lessons">
      <div className="lessons-page">

        {/* Sidebar toggle for mobile */}
        <button
          type="button"
          className="lessons-page__sidebar-toggle btn btn--secondary btn--sm"
          onClick={() => setSidebarOpen(prev => !prev)}
          aria-label="Toggle lesson list"
        >
          <TbList size={16} />
          {sidebarOpen ? 'Hide List' : 'Show Lessons'}
        </button>

        <div className="lessons-page__layout">

          {/* ── Lesson list sidebar ── */}
          {sidebarOpen && (
            <aside className="lessons-page__sidebar" aria-label="Lesson list">
              <h2 className="lessons-page__sidebar-title">Python Fundamentals</h2>

              {loading && (
                <div className="lessons-page__loading">
                  <TbLoader2 size={20} className="asmt-intro__spinner" />
                  <span>Loading lessons…</span>
                </div>
              )}

              {error && (
                <div className="lessons-page__error" role="alert">
                  <TbAlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              {!loading && !error && conceptIds.map(cid => (
                <div key={cid} className="lessons-page__group">
                  <h3 className="lessons-page__group-title">
                    <TbBrain size={14} aria-hidden="true" />
                    {grouped[cid].name}
                  </h3>
                  <ul className="lessons-page__list">
                    {grouped[cid].items.map(item => {
                      const isSelected = selected?.id === item.id
                      const isDone     = completedIds.has(item.id)
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            className={`lessons-page__item${isSelected ? ' lessons-page__item--active' : ''}${isDone ? ' lessons-page__item--done' : ''}`}
                            onClick={() => selectContent(item)}
                          >
                            <span className="lessons-page__item-icon">
                              {isDone
                                ? <TbCheck size={14} style={{ color: 'var(--success)' }} />
                                : <ContentTypeIcon type={item.contentType} size={14} />
                              }
                            </span>
                            <span className="lessons-page__item-label">{item.title}</span>
                            <span className={`lessons-page__item-diff lessons-page__item-diff--${DIFFICULTY_COLORS[item.difficulty] ?? 'blue'}`}>
                              {item.difficulty?.charAt(0)}
                            </span>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              ))}
            </aside>
          )}

          {/* ── Content area ── */}
          <main className="lessons-page__content" aria-label="Lesson content">
            {!selected && !loading && (
              <div className="lessons-page__empty">
                <div className="lessons-page__empty-icon"><TbBook2 size={40} /></div>
                <h2>Select a Lesson</h2>
                <p>Choose a lesson from the list on the left to begin learning.</p>
              </div>
            )}

            {selected && (
              <article className="lesson-article">
                {/* Article header */}
                <div className="lesson-article__header">
                  <div className="lesson-article__meta">
                    <span className={`rec-card__diff rec-card__diff--${DIFFICULTY_COLORS[selected.difficulty] ?? 'blue'}`}>
                      {selected.difficulty}
                    </span>
                    <span className="lesson-article__type">
                      <ContentTypeIcon type={selected.contentType} size={14} />
                      {selected.contentType}
                    </span>
                    {selected.estimatedMinutes && (
                      <span className="lesson-article__time">
                        <TbClock size={14} />
                        {selected.estimatedMinutes} min
                      </span>
                    )}
                    {completed && (
                      <span className="lesson-article__completed">
                        <TbCheck size={14} />
                        Completed
                      </span>
                    )}
                  </div>
                  <h1 className="lesson-article__title">{selected.title}</h1>
                  <p className="lesson-article__concept">
                    <TbBrain size={14} />
                    {selected.conceptName ?? selected.concept?.name ?? CONCEPT_NAMES[selected.conceptId ?? selected.concept?.id]}
                  </p>
                  {selected.description && (
                    <p className="lesson-article__desc">{selected.description}</p>
                  )}
                </div>

                {/* Objectives */}
                {selected.objectives && (
                  <div className="lesson-article__objectives">
                    <h3>
                      <TbStar size={16} /> Learning Objectives
                    </h3>
                    <ul>
                      {selected.objectives.split(';').map((obj, i) => (
                        <li key={i}>{obj.trim()}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Main content */}
                <div className="lesson-article__body">
                  {selected.content
                    ? <ContentRenderer content={selected.content} />
                    : <p className="lesson-article__no-content">
                        Content for this lesson is coming soon. Try the practice exercises to test your knowledge.
                      </p>
                  }
                </div>

                {/* Actions */}
                <div className="lesson-article__footer">
                  {selected.contentType === 'EXERCISE' ? (
                    <button
                      type="button"
                      className="btn btn--primary btn--md"
                      onClick={() => navigate(`/practice?conceptId=${selected.conceptId ?? selected.concept?.id}`)}
                    >
                      <TbCode size={16} />
                      Start Practice Exercises
                    </button>
                  ) : (
                    !completed ? (
                      <button
                        type="button"
                        className="btn btn--primary btn--md"
                        onClick={handleComplete}
                        disabled={completing || !studentId}
                      >
                        {completing ? (
                          <><TbLoader2 size={16} className="asmt-intro__spinner" /> Saving…</>
                        ) : (
                          <><TbCheck size={16} /> Mark as Complete</>
                        )}
                      </button>
                    ) : (
                      <div className="lesson-article__done-badge">
                        <TbCheck size={16} /> Lesson Completed
                      </div>
                    )
                  )}

                  <button
                    type="button"
                    className="btn btn--secondary btn--md"
                    onClick={() => navigate(`/practice?conceptId=${selected.conceptId ?? selected.concept?.id}`)}
                  >
                    <TbBrain size={16} />
                    Practice This Concept
                  </button>
                </div>
              </article>
            )}
          </main>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default LessonsPage
