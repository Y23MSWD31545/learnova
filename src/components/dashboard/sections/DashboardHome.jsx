import WelcomeSection       from './WelcomeSection'
import ContinueLearningCard  from './ContinueLearningCard'
import LearningPathSection   from './LearningPathSection'
import KnowledgeProfile      from './KnowledgeProfile'
import KnowledgeGapsSection  from './KnowledgeGapsSection'
import AIRecommendations     from './AIRecommendations'
import OverviewCards         from './OverviewCards'
import RecentActivity        from './RecentActivity'
import NextActionSection     from './NextActionSection'
import AITutorCard           from './AITutorCard'
import DiagnosticAssessmentCard from './DiagnosticAssessmentCard'

/**
 * DashboardHome — composes all dashboard sections in priority order.
 *
 * Information hierarchy (per Phase 3 brief):
 *
 *   PRIMARY (answer: "what should I learn next?")
 *     1. WelcomeSection
 *     2. ContinueLearningCard
 *     3. LearningPathSection
 *     4. KnowledgeProfile
 *     5. KnowledgeGapsSection
 *     6. AIRecommendations
 *
 *   SECONDARY
 *     7. OverviewCards
 *     8. RecentActivity  (alongside) Next Action + AI Tutor
 */
const DashboardHome = () => (
  <div className="db-home">

    {/* ── 1. Welcome ── */}
    <WelcomeSection />

    {/* ── 1b. Diagnostic Assessment CTA ── */}
    <DiagnosticAssessmentCard />

    {/* ── 2 + 3. Continue + Learning Path (side by side on wide desktop) ── */}
    <div className="db-home__two-col">
      <ContinueLearningCard />
      <LearningPathSection />
    </div>

    {/* ── 4. Knowledge Profile (full width — important) ── */}
    <KnowledgeProfile />

    {/* ── 5 + 6. Gaps + Recommendations (side by side on wide desktop) ── */}
    <div className="db-home__two-col">
      <KnowledgeGapsSection />
      <AIRecommendations />
    </div>

    {/* ── SECONDARY: Overview stats ── */}
    <OverviewCards />

    {/* ── SECONDARY: Activity + Next Action + AI Tutor ── */}
    <div className="db-home__two-col db-home__two-col--60-40">
      <RecentActivity />
      <div className="db-home__side-stack">
        <NextActionSection />
        <AITutorCard />
      </div>
    </div>

  </div>
)

export default DashboardHome
