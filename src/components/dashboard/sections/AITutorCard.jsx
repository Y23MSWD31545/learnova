import { TbBrain, TbSparkles } from 'react-icons/tb'

/**
 * AITutorCard — entry point placeholder for the AI Tutor feature.
 *
 * Phase 3: Shows a "Coming Soon" state.
 * Phase 4+: Will open the real AI Tutor chat interface at /dashboard/ai-tutor.
 *
 * No navigation is triggered in Phase 3.
 * Future: Replace the button onClick with navigation or open a chat modal.
 */
const AITutorCard = () => (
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

      {/* Coming Soon CTA */}
      <button
        type="button"
        className="btn btn--secondary btn--sm db-tutor__btn"
        aria-label="AI Tutor — coming soon"
        disabled
      >
        <TbSparkles size={14} aria-hidden="true" />
        Coming Soon
      </button>
    </div>
  </section>
)

export default AITutorCard
