import { TbCheck, TbX, TbSparkles } from 'react-icons/tb'
import SectionHeader from '../ui/SectionHeader'
import useReveal from '../../hooks/useReveal'

const COMPARISON = [
  {
    aspect: 'Learning Pace',
    traditional: 'Fixed schedule — everyone progresses at the same rate regardless of individual mastery.',
    learnova:    'Adapts to your personal pace — faster through familiar content, slower where you need more time.',
  },
  {
    aspect: 'Content',
    traditional: 'Identical curriculum for every student, regardless of background, goals, or learning style.',
    learnova:    'Fully personalized — content, depth, and examples are tailored to your specific needs and objectives.',
  },
  {
    aspect: 'Feedback',
    traditional: 'Delayed feedback through periodic exams and graded assignments that can take days or weeks.',
    learnova:    'Instant AI-powered feedback on every response — you know immediately where you went wrong and why.',
  },
  {
    aspect: 'Gap Detection',
    traditional: 'Knowledge gaps go undetected until they cause failure in assessments or future topics.',
    learnova:    'Continuous AI analysis identifies gaps the moment they appear and redirects your focus automatically.',
  },
  {
    aspect: 'Tutoring',
    traditional: 'Limited access to human tutors — expensive, time-constrained, and not always available when needed.',
    learnova:    '24/7 AI tutor available instantly — context-aware, patient, and ready to explain any concept.',
  },
  {
    aspect: 'Progress Insights',
    traditional: 'Generic grade reports and percentile rankings that tell you little about how to actually improve.',
    learnova:    'Deep analytics showing mastery levels, time-on-topic, knowledge retention, and clear next steps.',
  },
]

/** Single table row for the comparison */
const ComparisonRow = ({ aspect, traditional, learnova }) => (
  <tr>
    <td>{aspect}</td>
    <td className="cell--traditional">
      <div className="cell-indicator">
        <span className="cell-indicator__icon cell-indicator__icon--no" aria-hidden="true">
          <TbX size={15} />
        </span>
        <span>{traditional}</span>
      </div>
    </td>
    <td className="cell--learnova">
      <div className="cell-indicator">
        <span className="cell-indicator__icon cell-indicator__icon--yes" aria-hidden="true">
          <TbCheck size={15} />
        </span>
        <span>{learnova}</span>
      </div>
    </td>
  </tr>
)

/**
 * WhyLearnovaSection — Option A: side-by-side comparison table
 * (Traditional Learning vs Learnova AI) across 6 dimensions.
 */
const WhyLearnovaSection = () => {
  const ref = useReveal()

  return (
    <section
      id="about"
      className="section section--alt"
      aria-labelledby="why-heading"
      ref={ref}
    >
      <div className="container">

        <div className="reveal">
          <SectionHeader
            badge="Why Learnova AI"
            title={
              <>
                Intelligent Education{' '}
                <span className="gradient-text">vs. The Old Way</span>
              </>
            }
            subtitle="See how Learnova AI transforms every aspect of the learning experience compared to traditional, one-size-fits-all education."
          />
        </div>

        <div className="reveal reveal--d1 comparison-table-wrap">
          <table
            className="comparison-table"
            role="table"
            aria-label="Comparison of Traditional Learning vs Learnova AI"
          >
            <thead>
              <tr>
                <th scope="col">Aspect</th>
                <th scope="col">Traditional Learning</th>
                <th scope="col" className="col-learnova-header">
                  <span className="col-header-inner">
                    <TbSparkles size={15} aria-hidden="true" />
                    Learnova AI
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON.map((row) => (
                <ComparisonRow key={row.aspect} {...row} />
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </section>
  )
}

export default WhyLearnovaSection
