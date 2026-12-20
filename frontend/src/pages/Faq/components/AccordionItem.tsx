import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

export function AccordionItem({
  q,
  a,
}: {
  q: string
  a: string
}) {
  const [open, setOpen] = useState(false)

  return (
    <div
      className="rounded-md overflow-hidden border border-default bg-surface-1"
    >
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 text-left transition-colors hover:bg-surface-2"
      >
        <span className="font-medium text-sm pr-4 text-primary">
          {q}
        </span>
        <ChevronDown
          size={18}
          className={`flex-shrink-0 transition-transform duration-200 text-brand ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <div className={`accordion-content ${open ? 'open' : ''}`}>
        <div className="px-5 pb-5 text-sm leading-relaxed text-secondary">
          {a}
        </div>
      </div>
    </div>
  )
}
