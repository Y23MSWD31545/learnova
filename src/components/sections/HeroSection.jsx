import { TbBrain, TbArrowRight, TbSparkles, TbChartLine } from 'react-icons/tb'
import { Link } from 'react-router-dom'
import Button from '../ui/Button'
import heroImage from '../../assets/hero-visual.png'

/**
 * HeroSection — full-viewport hero with:
 *   - Left: badge, gradient headline, description, dual CTAs
 *   - Right: browser-frame device mockup with floating info cards
 *   - Animated background glow orbs
 *   - Auto-playing CSS entrance animations (no IntersectionObserver needed)
 */
const HeroSection = () => (
  <section id="home" className="hero section" aria-labelledby="hero-heading">
    {/* Decorative glow orbs */}
    <div className="hero__orb hero__orb--1" aria-hidden="true" />
    <div className="hero__orb hero__orb--2" aria-hidden="true" />

    <div className="container hero__grid">

      {/* ── Text Content ── */}
      <div className="hero__content">

        <span className="hero__badge badge">
          <TbSparkles size={13} aria-hidden="true" />
          AI-Powered Education Platform
        </span>

        <h1 id="hero-heading" className="hero__title">
          Learn Smarter with{' '}
          <span className="gradient-text">AI&#8209;Powered</span>{' '}
          Personalized Education
        </h1>

        <p className="hero__desc">
          Learnova AI adapts to your knowledge level, learning goals, and progress, identifies knowledge gaps,
          and builds a personalized learning path that continuously evolves with you powered by cutting-edge artificial intelligence
        </p>

        <div className="hero__actions">
          <Link to="/register" className="btn btn--primary btn--lg">
            Get Started&nbsp;<TbArrowRight size={18} aria-hidden="true" />
          </Link>
          <Button variant="secondary" size="lg" href="#features">
            Explore Features
          </Button>
        </div>
      </div>

      {/* ── Visual: Browser-frame mockup ── */}
      <div className="hero__visual">

        {/* Floating info cards */}
        <div className="hero__float-card hero__float-card--1" aria-hidden="true">
          <div className="hero__float-card-icon">
            <TbBrain size={18} />
          </div>
          <div>
            <div className="hero__float-card-label">AI Tutor</div>
            <div className="hero__float-card-value">Active &amp; Ready</div>
          </div>
        </div>

        <div className="hero__float-card hero__float-card--2" aria-hidden="true">
          <div className="hero__float-card-icon">
            <TbChartLine size={18} />
          </div>
          <div>
            <div className="hero__float-card-label">Learning Progress</div>
            <div className="hero__float-card-value">On Track ✓</div>
          </div>
        </div>

        {/* Browser / app frame */}
        <div
          className="hero__device-frame"
          role="img"
          aria-label="Learnova AI dashboard showing personalized learning paths and AI tutor interface"
        >
          {/* macOS-style title bar */}
          <div className="hero__device-bar" aria-hidden="true">
            <span className="hero__device-dot hero__device-dot--red" />
            <span className="hero__device-dot hero__device-dot--yellow" />
            <span className="hero__device-dot hero__device-dot--green" />
            <div className="hero__device-url">
              <span className="hero__device-url-text">learnova.ai/dashboard</span>
            </div>
          </div>

          {/* Dashboard screenshot */}
          <img
            src={heroImage}
            alt="Learnova AI dashboard showing personalized learning paths and AI chat interface"
            className="hero__device-screen"
            loading="eager"
          />
        </div>
      </div>
    </div>
  </section>
)

export default HeroSection
