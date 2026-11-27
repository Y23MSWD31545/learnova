import { TbTarget, TbClipboardList, TbMap, TbRepeat } from 'react-icons/tb'
import SectionHeader from '../ui/SectionHeader'
import StepCard from '../ui/StepCard'
import useReveal from '../../hooks/useReveal'

const STEPS = [
  {
    number: '01',
    icon: <TbTarget size={22} />,
    title: 'Tell Us Your Goal',
    description:
      'Share your learning objectives, current knowledge level, and how much time you can dedicate to studying each day.',
  },
  {
    number: '02',
    icon: <TbClipboardList size={22} />,
    title: 'Take an Assessment',
    description:
      'Our AI evaluates your existing knowledge through an intelligent diagnostic that precisely pinpoints your strengths and gaps.',
  },
  {
    number: '03',
    icon: <TbMap size={22} />,
    title: 'Get Your Learning Path',
    description:
      'Receive a personalized, structured curriculum designed specifically for you — with clear milestones and curated resources.',
  },
  {
    number: '04',
    icon: <TbRepeat size={22} />,
    title: 'Learn and Adapt',
    description:
      'Study with AI-powered guidance that continuously monitors your progress and adapts your path as your understanding deepens.',
  },
]

/**
 * HowItWorksSection — 4 numbered step cards in a horizontal grid
 * with a subtle connecting line (desktop). Responsive to 2-col and 1-col.
 */
const HowItWorksSection = () => {
  const ref = useReveal()

  return (
    <section
      id="how-it-works"
      className="section"
      aria-labelledby="hiw-heading"
      ref={ref}
    >
      <div className="container">

        <div className="reveal">
          <SectionHeader
            badge="The Process"
            title={
              <>
                How <span className="gradient-text">Learnova AI</span> Works
              </>
            }
            subtitle="Four simple steps from your learning goals to a completely personalized AI-driven education experience."
          />
        </div>

        <div className="hiw__steps">
          {/* Horizontal connector line (desktop only, aria-hidden) */}
          <div className="hiw__connector" aria-hidden="true" />

          {STEPS.map((step, i) => (
            <div
              className={`hiw__step-wrapper reveal reveal--d${i + 1}`}
              key={step.number}
            >
              <StepCard
                number={step.number}
                icon={step.icon}
                title={step.title}
                description={step.description}
              />
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}

export default HowItWorksSection
