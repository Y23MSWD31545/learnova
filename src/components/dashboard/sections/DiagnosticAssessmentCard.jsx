import { useNavigate } from 'react-router-dom'
import {
  TbBrain,
  TbArrowRight,
  TbClipboardCheck,
  TbSparkles,
} from 'react-icons/tb'

/**
 * DiagnosticAssessmentCard — dashboard entry point for the Python Fundamentals
 * Diagnostic Assessment (Assessment ID 2, Skill ID 2).
 *
 * Displayed as a prominent card in the Dashboard.
 * Navigates to /assessment/2 when the student clicks "Start Diagnostic".
 */
const DiagnosticAssessmentCard = () => {
  const navigate = useNavigate()

  const handleStart = () => {
    navigate('/assessment/2')
  }

  return (
    <section
      className="db-diagnostic"
      aria-labelledby="diagnostic-heading"
    >
      {/* Gradient glow orbs */}
      <div className="db-diagnostic__orb db-diagnostic__orb--1" aria-hidden="true" />
      <div className="db-diagnostic__orb db-diagnostic__orb--2" aria-hidden="true" />

      {/* Left: text content */}
      <div className="db-diagnostic__content">
        {/* Badge */}
        <div className="db-diagnostic__badges">
          <span className="badge">
            <TbSparkles size={12} aria-hidden="true" />
            Recommended First Step
          </span>
          <span className="badge">
            <TbClipboardCheck size={12} aria-hidden="true" />
            Diagnostic
          </span>
        </div>

        {/* Title */}
        <h2 id="diagnostic-heading" className="db-diagnostic__title">
          Python Fundamentals{' '}
          <span className="gradient-text">Diagnostic</span>
        </h2>

        {/* Description */}
        <p className="db-diagnostic__desc">
          Evaluate your current Python programming knowledge. Our AI will
          personalise your learning path based on your results.
        </p>

        {/* Meta */}
        <div className="db-diagnostic__meta">
          <span className="db-diagnostic__meta-item">
            <TbClipboardCheck size={14} aria-hidden="true" />
            5 Questions
          </span>
          <span className="db-diagnostic__meta-item">
            <TbBrain size={14} aria-hidden="true" />
            Python Fundamentals
          </span>
        </div>

        {/* CTA button */}
        <button
          type="button"
          id="start-diagnostic-btn"
          className="btn btn--primary btn--md db-diagnostic__cta"
          onClick={handleStart}
        >
          Start Diagnostic
          <TbArrowRight size={16} aria-hidden="true" />
        </button>
      </div>

      {/* Right: decorative icon */}
      <div className="db-diagnostic__illustration" aria-hidden="true">
        <div className="db-diagnostic__icon-wrap">
          <TbBrain size={56} />
        </div>
      </div>
    </section>
  )
}

export default DiagnosticAssessmentCard
