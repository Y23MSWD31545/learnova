import { TbSparkles, TbListNumbers, TbClock, TbRoute } from 'react-icons/tb'
import SectionHeader from '../ui/SectionHeader'
import StatCard from '../ui/StatCard'
import useReveal from '../../hooks/useReveal'

/**
 * Capability metrics — factual project-scope claims only.
 * No fake user counts, satisfaction rates, or real-world results.
 */
const METRICS = [
  {
    icon: <TbSparkles size={22} />,
    value: '6+',
    label: 'AI-Powered Features',
  },
  {
    icon: <TbListNumbers size={22} />,
    value: '4-Step',
    label: 'Adaptive Learning Process',
  },
  {
    icon: <TbClock size={22} />,
    value: '24/7',
    label: 'AI Learning Assistance',
  },
  {
    icon: <TbRoute size={22} />,
    value: '∞',
    label: 'Personalized Learning Paths',
  },
]

/**
 * StatsSection — four platform capability metric cards.
 * Values are project-scope facts, not fabricated statistics.
 */
const StatsSection = () => {
  const ref = useReveal()

  return (
    <section className="section" aria-labelledby="stats-heading" ref={ref}>
      <div className="container">

        <div className="reveal">
          <SectionHeader
            badge="Platform Capabilities"
            title={
              <>
                Built for <span className="gradient-text">Effective Learning</span>
              </>
            }
            subtitle="Core capabilities that define the Learnova AI experience and set it apart."
          />
        </div>

        <div className="stats__grid">
          {METRICS.map((metric, i) => (
            <div className={`reveal reveal--d${i + 1}`} key={metric.label}>
              <StatCard
                icon={metric.icon}
                value={metric.value}
                label={metric.label}
              />
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}

export default StatsSection
