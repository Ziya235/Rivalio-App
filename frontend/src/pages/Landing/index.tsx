import {
  HeroSection,
  SportsSection,
  FeaturesSection,
  HowItWorksSection,
  StatsSection,
  CommunitySection,
  TestimonialsSection,
  FaqSection,
  FinalCtaSection,
} from './components'

export default function LandingPage() {
  return (
    <div
      className="min-h-screen bg-bg"
    >
      <HeroSection />
      <SportsSection />
      <FeaturesSection />
      <HowItWorksSection />
      <StatsSection />
      <CommunitySection />
      <TestimonialsSection />
      <FaqSection />
      <FinalCtaSection />
    </div>
  )
}
