import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'
import HeroSection from '../components/sections/HeroSection'
import FeaturesSection from '../components/sections/FeaturesSection'
import HowItWorksSection from '../components/sections/HowItWorksSection'
import WhyLearnovaSection from '../components/sections/WhyLearnovaSection'
import StatsSection from '../components/sections/StatsSection'
import CtaSection from '../components/sections/CtaSection'

/**
 * LandingPage — top-level page for Phase 1.
 *
 * Assembles:
 *   Navbar → Hero → Features → How It Works →
 *   Why Learnova → Stats → CTA → Footer
 *
 * No routing, no state, no API calls — pure presentational.
 * Future phases will add Login, Register, Dashboard pages
 * alongside this as sibling routes.
 */
const LandingPage = () => (
  <>
    {/* Accessibility: skip to main content */}
    <a href="#main-content" className="skip-link">
      Skip to main content
    </a>

    <Navbar />

    <main id="main-content">
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <WhyLearnovaSection />
      <StatsSection />
      <CtaSection />
    </main>

    <Footer />
  </>
)

export default LandingPage
