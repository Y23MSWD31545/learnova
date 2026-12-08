import { useNavigate } from 'react-router-dom'
import { TbArrowRight, TbBrain, TbSparkles } from 'react-icons/tb'

/**
 * AITutorCard — dashboard entry point for the AI Tutor chat interface (/ai-tutor).
 */
const AITutorCard = () => {
  const navigate = useNavigate()

  return (
    <section className="db-tutor" aria-labelledby="tutor-heading">
      <div className="db-tutor__inner">
        {/* Icon */}
        <div className="db-tutor__icon" aria-hidden="true">
          <TbBrain size={24} />
        </div>

        {/* Content */}
        <div className="db-tutor__content">
          <h2 id="tutor-heading" className="db-tutor__title">
            AI Tutor
          </h2>
          <p className="db-tutor__desc">
            Get instant help on any topic you&apos;re studying. Your personal AI tutor
            is available 24/7.
          </p>
        </div>

        {/* Action CTA */}
        <button
          type="button"
          id="open-ai-tutor-btn"
          className="btn btn--primary btn--sm db-tutor__btn"
          onClick={() => navigate('/ai-tutor')}
          aria-label="Chat Now with AI Tutor"
        >
          <TbSparkles size={14} aria-hidden="true" />
          Chat Now
          <TbArrowRight size={14} aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}

export default AITutorCard
