import { useNavigate } from 'react-router-dom'
import { TbArrowRight, TbRoute } from 'react-icons/tb'

/**
 * WelcomeSection — top-of-dashboard hero greeting.
 *
 * Reads the actual logged-in student name from localStorage.
 * Shows a personalised greeting based on the time of day.
 */

const getGreeting = () => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

const getStoredUser = () => {
  try {
    const raw = localStorage.getItem('learnovaUser')
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

const WelcomeSection = () => {
  const navigate = useNavigate()
  const user = getStoredUser()
  const firstName = user?.fullName?.split(' ')[0] ?? 'Student'
  const greeting = getGreeting()

  return (
    <section className="db-welcome" aria-labelledby="welcome-heading">
      {/* Background orbs */}
      <div className="db-welcome__orb db-welcome__orb--1" aria-hidden="true" />
      <div className="db-welcome__orb db-welcome__orb--2" aria-hidden="true" />

      <div className="db-welcome__content">
        <div className="db-welcome__text">
          <span className="badge db-welcome__badge">
            Your personalized dashboard
          </span>

          <h2 id="welcome-heading" className="db-welcome__heading">
            {greeting},{' '}
            <span className="gradient-text">{firstName}!</span>
          </h2>

          <p className="db-welcome__sub">
            Ready to continue your Python learning journey? Your AI-powered
            learning path adapts to your progress in real time.
          </p>
        </div>

        <div className="db-welcome__actions">
          <button
            type="button"
            className="btn btn--primary btn--md"
            onClick={() => navigate('/practice?conceptId=1&mode=practice')}
          >
            <TbArrowRight size={16} aria-hidden="true" />
            Start Practicing
          </button>
          <button
            type="button"
            className="btn btn--secondary btn--md"
            onClick={() => navigate('/learning-path')}
          >
            <TbRoute size={16} aria-hidden="true" />
            View Learning Path
          </button>
        </div>
      </div>
    </section>
  )
}

export default WelcomeSection
