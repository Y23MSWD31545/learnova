import { TbArrowRight } from 'react-icons/tb'
import { RiSparklingFill } from 'react-icons/ri'
import { Link } from 'react-router-dom'
import Button from '../ui/Button'
import useReveal from '../../hooks/useReveal'

/**
 * CtaSection — final conversion block at the bottom of the landing page.
 * Centered layout with gradient headline, description, and dual CTAs.
 */
const CtaSection = () => {
  const ref = useReveal()

  return (
    <section
      className="section section--alt cta-section"
      aria-labelledby="cta-heading"
      ref={ref}
    >
      {/* Decorative background glow */}
      <div className="cta__bg-glow" aria-hidden="true" />

      <div className="container cta__inner reveal">

        {/* Badge */}
        <span className="badge">
          <RiSparklingFill size={13} aria-hidden="true" />
          Start Learning Today
        </span>

        {/* Headline */}
        <h2 id="cta-heading" className="cta__title">
          Ready to Transform Your{' '}
          <span className="gradient-text">Learning Journey?</span>
        </h2>

        {/* Supporting description */}
        <p className="cta__desc">
          Join the next generation of learners and experience the power of AI-driven
          personalized education. Your smarter, faster learning path starts right here.
        </p>

        {/* Action buttons */}
        <div className="cta__actions">
          <Link to="/register" className="btn btn--primary btn--lg">
            Get Started Free&nbsp;
            <TbArrowRight size={18} aria-hidden="true" />
          </Link>
          <Button variant="secondary" size="lg" href="#features">
            Explore Features
          </Button>
        </div>

      </div>
    </section>
  )
}

export default CtaSection
