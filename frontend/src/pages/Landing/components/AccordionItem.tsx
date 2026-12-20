import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

export function AccordionItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border border-default rounded-md overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-surface-2 transition-colors"
      >
        <span className="text-primary font-medium text-sm pr-4">{q}</span>
        <ChevronDown
          size={18}
          className={`text-brand flex-shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <div className={`accordion-content ${open ? 'open' : ''}`}>
        <div className="px-5 pb-5 text-sm text-secondary leading-relaxed">{a}</div>
      </div>
    </div>
  )
}
