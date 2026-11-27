import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  TbBrain,
  TbLoader2,
  TbAlertCircle,
  TbCircleCheck,
  TbChevronRight,
  TbFlask,
  TbUser,
  TbArrowLeft,
} from 'react-icons/tb'
import DashboardLayout from '../components/dashboard/layout/DashboardLayout'

/**
 * BktTest — /bkt-test  (TEMPORARY — remove before production)
 *
 * A diagnostic page for manually testing the Spring Boot BKT
 * (Bayesian Knowledge Tracing) REST API endpoints:
 *
 *   POST /api/bkt/update?studentId=6&conceptId=1&correct=true
 *   GET  /api/bkt/student/6
 *
 * This page intentionally surfaces raw HTTP status codes and response
 * bodies to help diagnose 403 / CORS issues reported during development.
 */

const BASE_URL = 'http://localhost:8080'

/** Student + concept used for all test calls */
const TEST_STUDENT_ID = 6
const TEST_CONCEPT_ID = 1

/* ─────────────────────────────────────────────────────────────
   Small helper — runs a fetch call and returns a normalised
   result object regardless of success / failure / CORS error.
───────────────────────────────────────────────────────────── */
const runRequest = async ({ method, url }) => {
  const started = Date.now()

  try {
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
    })

    const elapsed = Date.now() - started
    let body = null
    let rawText = ''

    try {
      rawText = await response.text()
      body = JSON.parse(rawText)
    } catch {
      body = rawText || null
    }

    return {
      ok:      response.ok,
      status:  response.status,
      statusText: response.statusText,
      body,
      elapsed,
      error:   null,
    }
  } catch (err) {
    // Network error, CORS block, or backend unreachable
    return {
      ok:         false,
      status:     null,
      statusText: null,
      body:       null,
      elapsed:    Date.now() - started,
      error:      err?.message ?? 'Unknown network error',
    }
  }
}

/* ─────────────────────────────────────────────────────────────
   StatusBadge — coloured pill showing HTTP status code
───────────────────────────────────────────────────────────── */
const StatusBadge = ({ status, ok }) => {
  let color
  if (status === null) color = 'bkt-badge--neutral'
  else if (ok)         color = 'bkt-badge--success'
  else if (status < 500) color = 'bkt-badge--warn'
  else                 color = 'bkt-badge--error'

  return (
    <span className={`bkt-badge ${color}`}>
      {status !== null ? `HTTP ${status}` : 'No response'}
    </span>
  )
}

/* ─────────────────────────────────────────────────────────────
   ResultPanel — renders one API call's outcome
───────────────────────────────────────────────────────────── */
const ResultPanel = ({ result }) => {
  if (!result) return null

  const { ok, status, statusText, body, elapsed, error } = result

  // Format body for display
  const displayBody =
    body && typeof body === 'object'
      ? JSON.stringify(body, null, 2)
      : (body !== null && body !== undefined && body !== '')
        ? String(body)
        : null

  return (
    <div className={`bkt-result ${ok ? 'bkt-result--ok' : 'bkt-result--fail'}`}>
      {/* Status row */}
      <div className="bkt-result__header">
        {ok
          ? <TbCircleCheck size={18} className="bkt-result__icon bkt-result__icon--ok"  aria-hidden="true" />
          : <TbAlertCircle size={18} className="bkt-result__icon bkt-result__icon--fail" aria-hidden="true" />
        }
        <div className="bkt-result__meta">
          <StatusBadge status={status} ok={ok} />
          {statusText && (
            <span className="bkt-result__status-text">{statusText}</span>
          )}
          <span className="bkt-result__elapsed">{elapsed} ms</span>
        </div>
      </div>

      {/* Network / CORS error */}
      {error && (
        <div className="bkt-result__error-block">
          <p className="bkt-result__error-label">Network / CORS Error</p>
          <pre className="bkt-result__pre">{error}</pre>
          <p className="bkt-result__hint">
            This usually means the backend is unreachable or a CORS policy is
            blocking the request. Check that Spring Boot is running on{' '}
            <code>localhost:8080</code> and that the{' '}
            <code>@CrossOrigin</code> annotation (or global CORS config) allows{' '}
            <code>http://localhost:5173</code>.
          </p>
        </div>
      )}

      {/* HTTP error body */}
      {!ok && !error && status !== null && (
        <div className="bkt-result__error-block">
          <p className="bkt-result__error-label">
            {status === 403
              ? '403 Forbidden — the endpoint rejected the request (missing auth token, wrong role, or no CORS header).'
              : status === 404
              ? '404 Not Found — the BKT endpoint does not exist yet on the backend.'
              : status === 500
              ? '500 Server Error — the backend threw an exception.'
              : `Error ${status} returned by the backend.`}
          </p>
        </div>
      )}

      {/* Response body */}
      {displayBody !== null && (
        <div className="bkt-result__body-block">
          <p className="bkt-result__body-label">Response Body</p>
          <pre className="bkt-result__pre">{displayBody}</pre>
        </div>
      )}

      {/* Empty body note */}
      {displayBody === null && !error && (
        <p className="bkt-result__empty">No response body returned.</p>
      )}
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────
   BktTest — main page component
───────────────────────────────────────────────────────────── */
const BktTest = () => {
  const navigate = useNavigate()

  /* ── Update mastery state ── */
  const [updateLoading, setUpdateLoading] = useState(false)
  const [updateResult,  setUpdateResult]  = useState(null)

  /* ── View mastery state ── */
  const [viewLoading, setViewLoading] = useState(false)
  const [viewResult,  setViewResult]  = useState(null)

  /* ── POST /api/bkt/update ── */
  const handleTestUpdate = async () => {
    setUpdateLoading(true)
    setUpdateResult(null)

    const url =
      `${BASE_URL}/api/bkt/update` +
      `?studentId=${TEST_STUDENT_ID}` +
      `&conceptId=${TEST_CONCEPT_ID}` +
      `&correct=true`

    const result = await runRequest({ method: 'POST', url })
    setUpdateResult(result)
    setUpdateLoading(false)
  }

  /* ── GET /api/bkt/student/:studentId ── */
  const handleViewMastery = async () => {
    setViewLoading(true)
    setViewResult(null)

    const url = `${BASE_URL}/api/bkt/student/${TEST_STUDENT_ID}`
    const result = await runRequest({ method: 'GET', url })
    setViewResult(result)
    setViewLoading(false)
  }

  const isAnyLoading = updateLoading || viewLoading

  return (
    <DashboardLayout pageTitle="BKT Test">
      <div className="bkt-page">

        {/* ── Back link ── */}
        <button
          type="button"
          className="bkt-back"
          onClick={() => navigate('/dashboard')}
          aria-label="Back to Dashboard"
        >
          <TbArrowLeft size={16} aria-hidden="true" />
          Back to Dashboard
        </button>

        {/* ── Page header ── */}
        <div className="bkt-header">
          <div className="bkt-header__icon-wrap" aria-hidden="true">
            <TbFlask size={28} />
          </div>
          <div>
            <h1 className="bkt-header__title">
              Learnova AI — BKT Testing
            </h1>
            <p className="bkt-header__desc">
              This is a temporary diagnostic page for testing the Spring Boot
              Bayesian Knowledge Tracing (BKT) API. It calls the backend
              directly using{' '}
              <code className="bkt-code">studentId={TEST_STUDENT_ID}</code> and{' '}
              <code className="bkt-code">conceptId={TEST_CONCEPT_ID}</code> and
              displays the raw HTTP response — including status codes, error
              bodies, and CORS failures — to help verify the backend integration.
            </p>
          </div>
        </div>

        {/* ── Warning banner ── */}
        <div className="bkt-warning" role="note">
          <TbAlertCircle size={16} aria-hidden="true" />
          <span>
            <strong>Temporary page</strong> — remove this route before production.
            If the backend returns <strong>HTTP 403</strong>, check{' '}
            <code className="bkt-code">@CrossOrigin</code> on the BKT controller
            or the Spring Security configuration.
          </span>
        </div>

        {/* ── Cards ── */}
        <div className="bkt-cards">

          {/* ── Card 1: Update Mastery ── */}
          <section className="bkt-card" aria-labelledby="bkt-update-heading">
            <div className="bkt-card__head">
              <TbBrain size={20} className="bkt-card__icon" aria-hidden="true" />
              <div>
                <h2 id="bkt-update-heading" className="bkt-card__title">
                  Test Mastery Update
                </h2>
                <p className="bkt-card__subtitle">
                  POST — Updates the BKT mastery estimate for a student on a concept.
                </p>
              </div>
            </div>

            {/* Endpoint pill */}
            <div className="bkt-endpoint">
              <span className="bkt-endpoint__method bkt-endpoint__method--post">POST</span>
              <code className="bkt-endpoint__url">
                /api/bkt/update?studentId={TEST_STUDENT_ID}&amp;conceptId={TEST_CONCEPT_ID}&amp;correct=true
              </code>
            </div>

            <button
              type="button"
              id="bkt-update-btn"
              className="btn btn--primary btn--md bkt-card__btn"
              onClick={handleTestUpdate}
              disabled={isAnyLoading}
              aria-busy={updateLoading}
            >
              {updateLoading ? (
                <>
                  <TbLoader2 size={16} className="asmt-intro__spinner" aria-hidden="true" />
                  Sending request…
                </>
              ) : (
                <>
                  Test Mastery Update
                  <TbChevronRight size={16} aria-hidden="true" />
                </>
              )}
            </button>

            <ResultPanel result={updateResult} />
          </section>

          {/* ── Card 2: View Student Mastery ── */}
          <section className="bkt-card" aria-labelledby="bkt-view-heading">
            <div className="bkt-card__head">
              <TbUser size={20} className="bkt-card__icon" aria-hidden="true" />
              <div>
                <h2 id="bkt-view-heading" className="bkt-card__title">
                  View Student Mastery
                </h2>
                <p className="bkt-card__subtitle">
                  GET — Retrieves all concept mastery records for a student.
                </p>
              </div>
            </div>

            {/* Endpoint pill */}
            <div className="bkt-endpoint">
              <span className="bkt-endpoint__method bkt-endpoint__method--get">GET</span>
              <code className="bkt-endpoint__url">
                /api/bkt/student/{TEST_STUDENT_ID}
              </code>
            </div>

            <button
              type="button"
              id="bkt-view-btn"
              className="btn btn--secondary btn--md bkt-card__btn"
              onClick={handleViewMastery}
              disabled={isAnyLoading}
              aria-busy={viewLoading}
            >
              {viewLoading ? (
                <>
                  <TbLoader2 size={16} className="asmt-intro__spinner" aria-hidden="true" />
                  Fetching mastery…
                </>
              ) : (
                <>
                  View Student Mastery
                  <TbChevronRight size={16} aria-hidden="true" />
                </>
              )}
            </button>

            <ResultPanel result={viewResult} />
          </section>

        </div>{/* /bkt-cards */}
      </div>{/* /bkt-page */}
    </DashboardLayout>
  )
}

export default BktTest
