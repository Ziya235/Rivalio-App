import {
  AboutHeader,
  AboutStats,
  AboutMission,
  AboutValues,
  AboutSteps,
  AboutCta,
} from './components'

export default function AboutUsPage() {

  return (
    <div
      className="min-h-screen pt-24 pb-20 bg-bg"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <AboutHeader />
        <AboutStats />
        <AboutMission />
        <AboutValues />
        <AboutSteps />
        <AboutCta />
      </div>
    </div>
  )
}
