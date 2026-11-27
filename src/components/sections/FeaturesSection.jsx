import { TbRoute, TbBrain, TbChartBar, TbBulb, TbTrendingUp, TbSparkles } from 'react-icons/tb'
import SectionHeader from '../ui/SectionHeader'
import FeatureCard from '../ui/FeatureCard'
import useReveal from '../../hooks/useReveal'

const FEATURES = [
  {
    icon: <TbRoute size={24} />,
    title: 'Personalized Learning Paths',
    description:
      'AI builds a unique curriculum tailored to your goals, current knowledge level, and preferred learning style — no two paths are the same.',
  },
  {
    icon: <TbBrain size={24} />,
    title: 'AI Tutor',
    description:
      'Get instant, context-aware explanations, hints, and guided walkthroughs from your personal AI tutor, available around the clock.',
  },
  {
    icon: <TbChartBar size={24} />,
    title: 'Adaptive Assessments',
    description:
      'Quizzes and evaluations that adjust their difficulty in real-time, focusing your practice on exactly the areas you need most.',
  },
  {
    icon: <TbBulb size={24} />,
    title: 'Knowledge Gap Detection',
    description:
      'Automatically surface hidden gaps in your understanding and receive targeted content to address them before they become obstacles.',
  },
  {
    icon: <TbTrendingUp size={24} />,
    title: 'Progress Tracking',
    description:
      'Visualize your entire learning journey with rich analytics, milestone tracking, and clear indicators of your growth over time.',
  },
  {
    icon: <TbSparkles size={24} />,
    title: 'Smart Recommendations',
    description:
      'Discover the most relevant courses, resources, and practice materials — intelligently curated to match your progress and goals.',
  },
]

/**
 * FeaturesSection — 6 feature cards in a 3-column grid (responsive).
 * Scroll-reveal animation via useReveal hook.
 */
const FeaturesSection = () => {
  const ref = useReveal()

  return (
    <section id="features" className="section section--alt" aria-labelledby="features-heading" ref={ref}>
      <div className="container">

        <div className="reveal">
          <SectionHeader
            badge="Platform Features"
            title={
              <>
                Everything You Need to{' '}
                <span className="gradient-text">Learn Effectively</span>
              </>
            }
            subtitle="Six AI-powered capabilities working together to give you the most personalized, effective learning experience possible."
          />
        </div>

        <div className="features__grid">
          {FEATURES.map((feature, i) => (
            <div
              className={`reveal reveal--d${(i % 3) + 1}`}
              key={feature.title}
            >
              <FeatureCard
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
              />
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}

export default FeaturesSection
