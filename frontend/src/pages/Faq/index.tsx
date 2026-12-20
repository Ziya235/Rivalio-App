import { FaqHeader, FaqList, FaqCta } from './components'

export default function FaqPage() {

  return (
    <div
      className="min-h-screen pt-24 pb-20 bg-bg"
    >
      <div className="max-w-[800px] mx-auto px-4 sm:px-6 lg:px-8">
        <FaqHeader />
        <FaqList />
        <FaqCta />
      </div>
    </div>
  )
}
